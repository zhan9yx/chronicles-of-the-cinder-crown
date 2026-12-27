/**
 * @file src/content/packs/weapons_tools/artisan_guild_tools/guildTools.js
 * High-craft procedural micro-voxel builders for 6 equippable artisan trade tools:
 *   1. tl_dwf_copperanvil_runic_tongs    (blacksmith, one-handed, right)
 *   2. tl_mir_mistfen_herbal_sickle      (alchemist, one-handed, right)
 *   3. tl_for_emerald_lumber_felling_axe (woodcutter, two-handed, right)
 *   4. tl_udk_deepwell_crystal_pickaxe   (miner, two-handed, right)
 *   5. tl_ast_scholar_brass_dividers     (scholar, one-handed, right)
 *   6. tl_tvn_master_cook_copper_ladle   (cook, one-handed, right)
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials,
 * zero floating voxels (preC = postC = 1, dropped = 0), drawCalls <= 10,
 * and calibrated grip/secondary sockets matching round5-armory-geometry.mjs.
 */

import {
  MAT,
  boxVox,
  createWeaponGrid,
  cylY,
  discVox,
  ellipsoidVox,
  lineVox,
  mixShade,
  pBone,
  pEndgrain,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pTimber,
  sculptTaperedTube,
  sculptWrappedGrip,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

/**
 * Sculpts a strictly 6-connected closed circular ring centered at (cx, cy, cz)
 * with orthogonal unit basis vectors `u` and `v`.
 */
function ring6(g, cx, cy, cz, r, u, v, colorFn, matFn, thickness = 0.6, steps = 48) {
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const ca = Math.cos(a) * r;
    const sa = Math.sin(a) * r;
    const px = cx + u[0] * ca + v[0] * sa;
    const py = cy + u[1] * ca + v[1] * sa;
    const pz = cz + u[2] * ca + v[2] * sa;
    const ix = Math.round(px);
    const iy = Math.round(py);
    const iz = Math.round(pz);
    const col = typeof colorFn === 'function' ? colorFn(a, ix, iy, iz) : colorFn;
    const mat = typeof matFn === 'function' ? matFn(a, ix, iy, iz) : matFn;
    if (prev) {
      lineVox(g, prev, [ix, iy, iz], col, mat);
    }
    if (thickness >= 0.85) {
      ellipsoidVox(g, px, py, pz, thickness, thickness, thickness, col, mat);
    } else {
      setVox(g, ix, iy, iz, col, mat);
    }
    prev = [ix, iy, iz];
  }
}

/**
 * Sculpts a strictly 6-connected rectangular cross-section swept along a polyline
 * of `{ x, y, z, rx, rz }` stations (or `{ x, y, z, ry, rz }`), keeping edges sharp.
 */
function sweepOctStrip(g, pts, colorFn, matFn) {
  for (let seg = 0; seg < pts.length - 1; seg += 1) {
    const a = pts[seg];
    const b = pts[seg + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    const steps = Math.max(4, Math.ceil(dist * 2.5));
    let px = Math.round(a.x);
    let py = Math.round(a.y);
    let pz = Math.round(a.z);
    for (let s = 0; s <= steps; s += 1) {
      const lt = s / steps;
      const gt = (seg + lt) / Math.max(1, pts.length - 1);
      const cx = a.x + (b.x - a.x) * lt;
      const cy = a.y + (b.y - a.y) * lt;
      const cz = a.z + (b.z - a.z) * lt;
      const rx = (a.rx ?? 1.2) + ((b.rx ?? a.rx ?? 1.2) - (a.rx ?? 1.2)) * lt;
      const rz = (a.rz ?? 1.2) + ((b.rz ?? a.rz ?? 1.2) - (a.rz ?? 1.2)) * lt;
      const ry = (a.ry ?? 0.6) + ((b.ry ?? a.ry ?? 0.6) - (a.ry ?? 0.6)) * lt;
      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      const col = typeof colorFn === 'function' ? colorFn(gt, ix, iy, iz) : colorFn;
      const mat = typeof matFn === 'function' ? matFn(gt, ix, iy, iz) : matFn;
      if (ix !== px) setVox(g, ix, py, pz, col, mat);
      if (iy !== py) setVox(g, ix, iy, pz, col, mat);
      if (iz !== pz) setVox(g, ix, iy, iz, col, mat);
      for (let dy = -Math.floor(ry); dy <= Math.floor(ry); dy += 1) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
          for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
            const nx = Math.abs(dx) / Math.max(0.5, rx);
            const nz = Math.abs(dz) / Math.max(0.5, rz);
            if (nx <= 1.02 && nz <= 1.02 && nx + nz <= 1.72) {
              const cc = typeof colorFn === 'function' ? colorFn(gt, ix + dx, iy + dy, iz + dz) : colorFn;
              setVox(g, ix + dx, iy + dy, iz + dz, cc, mat);
            }
          }
        }
      }
      px = ix;
      py = iy;
      pz = iz;
    }
  }
}

// ============================================================================
// 1. Copperanvil Dwarven Runic Forging Tongs (`tl_dwf_copperanvil_runic_tongs`)
//    Blacksmith, one-handed, right. 6 materials: iron, forged_metal, brass,
//    fur, fabric, emissive_rune.
// ============================================================================
function copperanvilRunicTongs(vs) {
  const g = createWeaponGrid(44, 62, 24, vs);
  const cx = 22;
  const cz = 12;

  const iron = pMetal(0x363a42, 0.11);
  const ironSoot = pMetal(0x272a30, 0.10);
  const steel = pMetal(0x8893a2, 0.09);
  const brass = pMetal(0xcf9a3e, 0.09);
  const brassDark = pMetal(0x8e6426, 0.10);
  const copper = pMetal(0xb56634, 0.10);
  const leather = pLeather(0x56321f, 0.09);
  const cord = pFabric(0x7d5736, 0.08);

  // Twin forged-iron reins rising from grounded flared butt-caps to pivot boss (y = 0..33)
  for (const side of [-1, 1]) {
    const reinPts = [
      { x: cx + side * 6.5, y: 1, z: cz, rx: 1.5, ry: 0.6, rz: 1.5 },
      { x: cx + side * 6.1, y: 9, z: cz, rx: 1.3, ry: 0.6, rz: 1.3 },
      { x: cx + side * 5.0, y: 19, z: cz, rx: 1.35, ry: 0.6, rz: 1.35 },
      { x: cx + side * 3.6, y: 27, z: cz, rx: 1.45, ry: 0.6, rz: 1.45 },
      { x: cx + side * 1.9, y: 33, z: cz, rx: 1.8, ry: 0.6, rz: 1.8 },
    ];
    sweepOctStrip(
      g,
      reinPts,
      (gt, x, y, z) => (gt < 0.08 ? brass(x, y, z) : gt > 0.85 ? ironSoot(x, y, z) : iron(x, y, z)),
      (gt) => (gt < 0.08 ? MAT.BRASS : MAT.IRON)
    );

    // Grounded flared rounded brass-rimmed rein butt-cap at y = 0..3
    boxVox(g, cx + side * 6.5 - 2, 0, cz - 2, cx + side * 6.5 + 2, 1, cz + 2, brassDark, MAT.BRASS);
    boxVox(g, cx + side * 6.5 - 2, 2, cz - 2, cx + side * 6.5 + 2, 2, cz + 2, iron, MAT.IRON);
    setVox(g, cx + side * 6.5, 0, cz + 2, brass(cx + side * 6.5, 0, cz + 2), MAT.BRASS);
    setVox(g, cx + side * 6.5, 0, cz - 2, brass(cx + side * 6.5, 0, cz - 2), MAT.BRASS);
  }

  // Sliding dwarven brass U-clip latch / tong-ring keeper bridging both reins near base (y = 4..7)
  boxVox(g, cx - 8, 4, cz - 2, cx + 8, 6, cz + 2, brassDark, MAT.BRASS);
  boxVox(g, cx - 7, 5, cz - 2, cx + 7, 5, cz + 2, brass, MAT.BRASS);
  boxVox(g, cx - 4, 4, cz - 1, cx + 4, 6, cz + 1, ironSoot, MAT.IRON);
  // Open rectangular slot in latch center so it reads as a true forged keeper clip
  g.clearBox(cx - 3, 5, cz - 1, cx + 3, 5, cz + 1);
  // Tiny copper rivet pins on latch cheeks
  for (const sx of [-7, 7]) {
    setVox(g, cx + sx, 5, cz + 2, copper(cx + sx, 5, cz + 2), MAT.BRASS);
    setVox(g, cx + sx, 5, cz - 2, copper(cx + sx, 5, cz - 2), MAT.BRASS);
  }

  // Matched oiled leather helical wraps on both reins (primary right slightly taller)
  for (const side of [-1, 1]) {
    const yTop = side === 1 ? 25 : 23;
    for (let y = 11; y <= yTop; y += 1) {
      const t = (y - 1) / 32;
      const rx = Math.round(cx + side * (6.2 - t * 2.5));
      const isEnd = y === 11 || y === yTop;
      if (isEnd) {
        discVox(g, rx, y, cz, 2.0, 2.0, side === 1 ? brass : brassDark, MAT.BRASS);
        continue;
      }
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (dx * dx + dz * dz > 4.2) continue;
          const ang = Math.atan2(dz, dx);
          const helix = Math.sin((y / 4.2) * Math.PI * 2 + side * ang * 1.2);
          const isCord = helix > 0.62;
          setVox(
            g,
            rx + dx,
            y,
            cz + dz,
            isCord ? cord(rx + dx, y, cz + dz) : leather(rx + dx, y, cz + dz),
            isCord ? MAT.FABRIC : MAT.LEATHER
          );
        }
      }
    }
  }

  // Heavy Dwarven Octagonal Box-Joint Pivot Boss (y = 32..40)
  for (let y = 32; y <= 40; y += 1) {
    const hw = y === 32 || y === 40 ? 4 : 5;
    const hz = y === 32 || y === 40 ? 2 : 3;
    for (let z = cz - hz; z <= cz + hz; z += 1) {
      for (let x = cx - hw; x <= cx + hw; x += 1) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - 36);
        if (dx + dy > 7) continue;
        const isStepEdge = Math.abs(z - cz) === hz && (dx === hw || dy === 4);
        if (isStepEdge) continue;
        setVox(g, x, y, z, (x + y) % 5 === 0 ? ironSoot(x, y, z) : iron(x, y, z), MAT.IRON);
      }
    }
  }
  // Stepped bronze washers & proud domed brass pivot rivet on BOTH front (+Z) and rear (-Z) faces
  for (const side of [-1, 1]) {
    const wz = cz + side * 4;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.4) {
          setVox(g, cx + dx, 36 + dy, wz, d <= 1.2 ? brass(cx + dx, 36 + dy, wz) : brassDark(cx + dx, 36 + dy, wz), MAT.BRASS);
        }
      }
    }
    setVox(g, cx, 36, cz + side * 5, brass(cx, 36, cz + side * 5), MAT.BRASS);
    // Tiny ember-lit dwarven rune ticks flanking pivot washer
    setVox(g, cx - 4, 36, cz + side * 3, 0xe87b22, MAT.EMISSIVE);
    setVox(g, cx + 4, 36, cz + side * 3, 0xe87b22, MAT.EMISSIVE);
    // Four peened corner alignment studs
    for (const [sx, sy] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) {
      setVox(g, cx + sx, 36 + sy, cz + side * 3, copper(cx + sx, 36 + sy, cz + side * 3), MAT.BRASS);
    }
  }

  // Glowing Orange-Hot Forged Steel Bar (horizontal billet clamped firmly across jaws!)
  // y = 48..52, x = 7..37, z = cz - 2 .. cz + 2
  const barY1 = 52;
  for (let x = 7; x <= 37; x += 1) {
    const distFromCenter = Math.abs(x - cx);
    // Clean tapered forged blade tip on +X end (x >= 31) and chamfered hammered tail on -X end
    const halfY = x > 31 ? Math.max(0.8, 2 - (x - 31) * 0.22) : (x < 10 ? 1.5 : 2);
    const halfZ = x > 31 ? Math.max(0.8, 2 - (x - 31) * 0.22) : (x < 10 ? 1.5 : 2);
    const iy0 = Math.round(50 - halfY);
    const iy1 = Math.round(50 + halfY);
    const iz0 = Math.round(cz - halfZ);
    const iz1 = Math.round(cz + halfZ);
    for (let y = iy0; y <= iy1; y += 1) {
      for (let z = iz0; z <= iz1; z += 1) {
        const isCorner = (y === iy0 || y === iy1) && (z === iz0 || z === iz1) && (x > 29 || x < 10);
        if (isCorner) continue;
        let col;
        let mat;
        if (distFromCenter <= 5.5) {
          col = (y === 50 && z === cz) ? 0xfff3b0 : 0xffb338;
          mat = MAT.EMISSIVE;
        } else if (distFromCenter <= 10.5) {
          col = (y === 50 || Math.abs(z - cz) <= 1) ? 0xff7b1c : 0xe64e16;
          mat = MAT.EMISSIVE;
        } else if (x > 22 && distFromCenter <= 14.5) {
          col = x >= 35 ? 0xe65b1c : 0xc43618;
          mat = MAT.EMISSIVE;
        } else if (x < 11) {
          col = ironSoot(x, y, z);
          mat = MAT.IRON;
        } else {
          col = mixShade(0x6e241b, steel(x, y, z), Math.min(1, Math.max(0, (distFromCenter - 10) / 7)));
          mat = MAT.STEEL;
        }
        setVox(g, x, y, z, col, mat);
      }
    }
  }
  // Smooth glowing bevel fuller highlight along top spine of hot bar
  for (let x = 13; x <= 32; x += 1) {
    setVox(g, x, barY1, cz, x > 26 ? 0xff9830 : 0xffd15c, MAT.EMISSIVE);
  }

  // Twin Stout Curved Box-Jaws clamping solidly OVER & UNDER the glowing steel bar (y = 39..57)
  // Upper/Lower clamping jaw arms flare vertically front/back (along Z) gripping the bar faces tight
  for (const sideZ of [-1, 1]) {
    // Base jaw cheek rooted into pivot boss (y = 39..45)
    for (let y = 39; y <= 46; y += 1) {
      const zOff = Math.round(1 + ((y - 39) / 7) * 2.2);
      const zA = cz + sideZ * zOff;
      boxVox(g, cx - 4, y, zA, cx + 4, y, zA + sideZ, ironSoot, MAT.IRON);
      // Bright brushed steel outer chamfer
      setVox(g, cx - 4, y, zA + sideZ, steel(cx - 4, y, zA + sideZ), MAT.STEEL);
      setVox(g, cx + 4, y, zA + sideZ, steel(cx + 4, y, zA + sideZ), MAT.STEEL);
    }
    // Box-jaw gripping lip clamping straight onto front/back faces of hot steel billet (y = 47..54)
    const zJaw = cz + sideZ * 3;
    boxVox(g, cx - 4, 47, zJaw, cx + 4, 54, zJaw, iron, MAT.IRON);
    // Brass runic collar band across outer jaw neck
    boxVox(g, cx - 4, 43, zJaw, cx + 4, 44, zJaw, brass, MAT.BRASS);
    // Curved overhanging jaw fingers reaching over the top face of the hot bar (y = 53..56)
    const zInner = cz + sideZ * 2;
    boxVox(g, cx - 3, 53, Math.min(zInner, zJaw), cx + 3, 54, Math.max(zInner, zJaw), iron, MAT.IRON);
    boxVox(g, cx - 2, 55, cz + sideZ, cx + 2, 56, cz + sideZ * 2, steel, MAT.STEEL);
    // Serrated gripping lugs engaging front/back bar corners
    for (const tx of [-3, 0, 3]) {
      setVox(g, cx + tx, 53, cz + sideZ * 2, steel(cx + tx, 53, cz + sideZ * 2), MAT.STEEL);
    }
  }
  // Keep subtle split throat groove along cz at y = 55..56 while locking jaw cheeks over x = cx ± 3
  for (const jx of [-3, 3]) {
    boxVox(g, cx + jx, 53, cz - 2, cx + jx, 54, cz + 2, iron, MAT.IRON);
    boxVox(g, cx + jx, 46, cz - 2, cx + jx, 47, cz + 2, iron, MAT.IRON);
  }
  // Twin curved side-guard shoulders flanking jaws for unmistakable heavy dwarven tongs silhouette
  for (const sx of [-1, 1]) {
    lineVox(g, [cx + sx * 4, 39, cz], [cx + sx * 6, 46, cz], ironSoot, MAT.IRON);
    lineVox(g, [cx + sx * 6, 46, cz], [cx + sx * 4, 51, cz], iron, MAT.IRON);
    setVox(g, cx + sx * 6, 46, cz, brass(cx + sx * 6, 46, cz), MAT.BRASS);
  }

  return {
    grid: g,
    gripVox: [cx + 5, 19, cz],
    secondaryVox: null,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. Mistfen Bronze & Jade Botanical Herbal Sickle (`tl_mir_mistfen_herbal_sickle`)
//    Alchemist, one-handed, right. 6 materials: brass, glaze, timber, fabric,
//    fur, forged_metal.
// ============================================================================
function mistfenHerbalSickle(vs) {
  const g = createWeaponGrid(48, 58, 18, vs);
  const cx = 18;
  const cz = 9;

  const bronze = pMetal(0xb58442, 0.10);
  const bronzeDark = pMetal(0x7c5426, 0.10);
  const bronzeBright = pMetal(0xd9ab5c, 0.08);
  const patina = pGlaze(0x3a7d72, 0.09);
  const jadeDeep = pGlaze(0x216b52, 0.09);
  const jadeMid = pGlaze(0x3ba07a, 0.08);
  const jadeEdge = pMetal(0xb8e6cf, 0.06);
  const bogOak = pTimber(0x4b3525, 0.10);
  const reed = pFabric(0xb89c5e, 0.10);
  const reedDark = pFabric(0x88723e, 0.10);
  const cordOlive = pLeather(0x384226, 0.09);

  // Open Hollow Brass Pommel Hanging Ring grounded flat at y = 0..1
  ring6(g, cx, 4.5, cz, 3.6, [1, 0, 0], [0, 1, 0], (a, x, y, z) => (
    Math.sin(a * 4) > 0.7 ? bronzeBright(x, y, z) : bronze(x, y, z)
  ), MAT.BRASS, 0.9, 44);
  // Flat grounded bottom contact bar so LOD1 keeps minY === 0 cleanly
  boxVox(g, cx - 2, 0, cz - 1, cx + 2, 1, cz + 1, bronzeDark, MAT.BRASS);
  // Thickened forged stem collar linking pommel ring to grip from both front & side
  boxVox(g, cx - 2, 7, cz - 2, cx + 2, 10, cz + 2, bronze, MAT.BRASS);
  boxVox(g, cx - 1, 6, cz - 1, cx + 1, 8, cz + 1, bronzeDark, MAT.BRASS);
  setVox(g, cx, 8, cz + 2, jadeMid(cx, 8, cz + 2), MAT.GLAZE);
  setVox(g, cx, 8, cz - 2, jadeMid(cx, 8, cz - 2), MAT.GLAZE);

  // Smooth Braided Mistfen Reed Ergonomic Grip (y = 10..25) with clean parallel olive bindings
  for (let y = 10; y <= 25; y += 1) {
    const t = (y - 10) / 15;
    const gx = cx;
    const r = 2.0 + Math.sin(t * Math.PI) * 0.42;
    if (y === 10 || y === 17 || y === 25) {
      discVox(g, gx, y, cz, r + 0.35, r + 0.35, y === 17 ? cordOlive : bronze, y === 17 ? MAT.LEATHER : MAT.BRASS);
      continue;
    }
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (dx * dx + dz * dz > r * r + 0.2) continue;
        const ang = Math.atan2(dz, dx);
        const helix = Math.sin((y / 4.4) * Math.PI * 2 + ang * 1.3);
        const counter = Math.sin((y / 4.4) * Math.PI * 2 - ang * 1.3);
        if (helix > 0.62) {
          setVox(g, gx + dx, y, cz + dz, cordOlive(gx + dx, y, cz + dz), MAT.LEATHER);
        } else if (counter > 0.52) {
          setVox(g, gx + dx, y, cz + dz, reedDark(gx + dx, y, cz + dz), MAT.FABRIC);
        } else {
          setVox(g, gx + dx, y, cz + dz, reed(gx + dx, y, cz + dz), MAT.FABRIC);
        }
      }
    }
  }

  // Flared Bronze Lotus Bolster Ferrule & Carved Jade Leaf Guard Ears (y = 25..31)
  for (let y = 25; y <= 31; y += 1) {
    const t = (y - 25) / 6;
    const rx = 2.5 + t * 1.4;
    const rz = 2.1 + t * 0.6;
    discVox(g, cx, y, cz, rx, rz, (x, yy, z) => (
      y === 28 ? patina(x, yy, z) : y >= 30 ? bronzeBright(x, yy, z) : bronze(x, yy, z)
    ), y === 28 ? MAT.GLAZE : MAT.BRASS);
  }
  // Twin swept carved jade leaf guard ears flanking bolster
  for (const s of [-1, 1]) {
    lineVox(g, [cx + s * 3, 29, cz], [cx + s * 5, 31, cz], jadeDeep, MAT.GLAZE);
    lineVox(g, [cx + s * 5, 31, cz], [cx + s * 6, 30, cz], jadeMid, MAT.GLAZE);
    setVox(g, cx + s * 4, 30, cz + 1, bronzeBright(cx + s * 4, 30, cz + 1), MAT.BRASS);
    setVox(g, cx + s * 4, 30, cz - 1, bronzeBright(cx + s * 4, 30, cz - 1), MAT.BRASS);
  }

  // Solid Bronze Tang Neck joining bolster smoothly into lower crescent heel (y = 30..35)
  sculptTaperedTube(
    g,
    [
      { x: cx, y: 29, z: cz, r: 2.3 },
      { x: cx + 4, y: 31, z: cz, r: 2.1 },
      { x: cx + 9, y: 32.5, z: cz, r: 1.9 },
    ],
    (_gt, x, y, z) => bronze(x, y, z),
    MAT.BRASS
  );

  // Sweeping Crescent Bronze-and-Jade Botanical Moon-Sickle Blade
  // Arc center sits inside open mouth at (acx, acy) so blade sweeps gracefully +X, up, and hooks -X
  const acx = cx + 6;
  const acy = 43.5;
  const steps = 110;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0 = thick heel (+225 deg? Let's trace exact trig!)
    // -78 deg (bottom right heel: x = acx + 2, y = acy - 11) -> 0 deg (far right belly) -> +148 deg (hooked left beak!)
    const deg = -78 + t * 228;
    const rad = (deg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);

    // Outer bronze spine radius swells slightly mid-arc then tapers smoothly to sharp hook tip
    const rSpine = 12.2 + Math.sin(t * Math.PI) * 1.4 - t * 1.8;
    // Blade chord width peaks along the middle harvest belly (t = 0.35..0.62) and tapers to zero at heel/beak
    const bladeW = 1.6 + Math.sin(Math.pow(t, 0.85) * Math.PI) * 5.2 * (1 - 0.15 * t);
    const rInner = Math.max(4.5, rSpine - bladeW);

    for (let rr = rInner; rr <= rSpine; rr += 0.45) {
      const f = (rr - rInner) / Math.max(0.5, rSpine - rInner); // 0 = razor inner edge, 1 = outer bronze spine
      const bx = acx + ux * rr;
      const by = acy + uy * rr;

      if (f >= 0.72) {
        // Sleek hammered bronze outer crescent spine (flush patina accents along cheek faces)
        const isRidge = f >= 0.90 && t < 0.85;
        const isPatinaInlay = f >= 0.75 && f < 0.86 && t > 0.14 && t < 0.74 && Math.sin(t * 18) > 0.78;
        const col = isRidge ? bronzeDark(bx, by, cz) : bronze(bx, by, cz);
        boxVox(g, bx, by, cz - (f >= 0.78 ? 1 : 0), bx, by, cz + (f >= 0.78 ? 1 : 0), col, MAT.BRASS);
        if (isPatinaInlay) {
          setVox(g, bx, by, cz + 1, patina(bx, by, cz + 1), MAT.GLAZE);
          setVox(g, bx, by, cz - 1, patina(bx, by, cz - 1), MAT.GLAZE);
        }
      } else if (f >= 0.56) {
        // Smooth bronze-jade inlaid botanical rib transition
        const isVein = Math.sin(t * 20) > 0.65;
        boxVox(g, bx, by, cz - 1, bx, by, cz + 1, isVein ? bronzeBright(bx, by, cz) : jadeDeep(bx, by, cz), isVein ? MAT.BRASS : MAT.GLAZE);
      } else if (f >= 0.22) {
        // Rich celadon & emerald carved jade main blade body
        const col = f > 0.4 ? jadeDeep(bx, by, cz) : jadeMid(bx, by, cz);
        setVox(g, bx, by, cz, col, MAT.GLAZE);
        if (f > 0.34 && t < 0.82) {
          setVox(g, bx, by, cz + 1, jadeDeep(bx, by, cz + 1), MAT.GLAZE);
          setVox(g, bx, by, cz - 1, jadeDeep(bx, by, cz - 1), MAT.GLAZE);
        }
      } else {
        // Razor-pale honed mint-jade cutting inner edge (1 voxel thin for crisp sharp silhouette)
        setVox(g, bx, by, cz, jadeEdge(bx, by, cz), MAT.STEEL);
      }
    }
  }

  // Subtle decorative herbalist brass charm bead tucked tightly against right heel shoulder
  setVox(g, cx + 10, 31, cz, bronzeBright(cx + 10, 31, cz), MAT.BRASS);
  setVox(g, cx + 10, 30, cz, bronze(cx + 10, 30, cz), MAT.BRASS);
  setVox(g, cx + 10, 29, cz, jadeMid(cx + 10, 29, cz), MAT.GLAZE);

  return {
    grid: g,
    gripVox: [cx, 17, cz],
    secondaryVox: null,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. Emerald Bough Double-Bevel Woodsman Felling Axe (`tl_for_emerald_lumber_felling_axe`)
//    Woodcutter, two-handed, right. 8 materials: timber, endgrain, iron,
//    forged_metal, brass, fur, fabric, glaze.
// ============================================================================
function axeHaftCenterX(y) {
  // Authentic ergonomic American/Elven felling axe S-curve
  if (y <= 10) return 18 - (10 - y) * 0.25;
  if (y <= 36) return 18 + Math.sin(((y - 10) / 26) * Math.PI) * 2.0;
  if (y <= 66) return 18 - Math.sin(((y - 36) / 30) * Math.PI) * 1.4;
  return 18;
}

function emeraldLumberFellingAxe(vs) {
  const g = createWeaponGrid(56, 94, 20, vs);
  const cz = 10;

  const oak = pTimber(0x8e5c30, 0.11);
  const oakDark = pTimber(0x5e3a1d, 0.10);
  const oakEnd = pEndgrain(0xb6864f, 0.09);
  const leather = pLeather(0x4f2e1c, 0.09);
  const leatherOlive = pLeather(0x364628, 0.09);
  const rawCord = pFabric(0x7a5834, 0.08);
  const brass = pMetal(0xd4a442, 0.09);
  const brassDark = pMetal(0x8c6424, 0.10);
  const iron = pMetal(0x353940, 0.11);
  const steel = pMetal(0x9ca7b5, 0.08);
  const edgeBright = pMetal(0xd4dce6, 0.06);
  const emerald = pGlaze(0x287c52, 0.09);

  // S-curved oval seasoned oak felling haft (y = 0..86) with swelled fawn's-foot butt
  for (let y = 0; y <= 86; y += 1) {
    const cx = axeHaftCenterX(y);
    const isButt = y <= 8;
    const rx = isButt ? 2.4 + Math.pow((8 - y) / 8, 1.1) * 1.9 : (y >= 68 ? 2.35 : 2.1);
    const rz = isButt ? 1.8 + (8 - y) * 0.08 : 1.55;
    for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz > 1.04) continue;
        // Grounded forged-iron butt-plate shoe at y = 0..1
        if (y <= 1) {
          setVox(g, x, y, z, iron(x, y, z), MAT.IRON);
        } else if (y === 2) {
          setVox(g, x, y, z, brassDark(x, y, z), MAT.BRASS);
        } else if (y >= 84) {
          // Crowned oak handle endgrain protruding cleanly out top of axe eye
          setVox(g, x, y, z, Math.abs(x - cx) < 0.7 ? brass(x, y, z) : oakEnd(x, y, z), Math.abs(x - cx) < 0.7 ? MAT.BRASS : MAT.ENDGRAIN);
        } else {
          const grain = Math.abs(Math.sin((x - cx) * 1.6 + y * 0.14)) > 0.75;
          setVox(g, x, y, z, grain ? oakDark(x, y, z) : oak(x, y, z), MAT.TIMBER);
        }
      }
    }
  }
  // Real carved open brass-rimmed lanyard pinhole in deer-foot swell (y = 4..5)
  const pinX = Math.round(axeHaftCenterX(4.5) - 1);
  g.clearBox(pinX, 4, cz - 2, pinX + 1, 5, cz + 2);
  boxVox(g, pinX - 1, 4, cz - 1, pinX - 1, 5, cz + 1, brass, MAT.BRASS);
  boxVox(g, pinX + 2, 4, cz - 1, pinX + 2, 5, cz + 1, brass, MAT.BRASS);

  // Lower hand leather spiral grip wrap (y = 11..28) -> primary gripVox at y = 20
  for (let y = 11; y <= 28; y += 1) {
    const cx = Math.round(axeHaftCenterX(y));
    const isRing = y === 11 || y === 28;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if ((dx * dx) / 7.5 + (dz * dz) / 4.2 > 1.02) continue;
        if (isRing) {
          setVox(g, cx + dx, y, cz + dz, brass(cx + dx, y, cz + dz), MAT.BRASS);
        } else {
          const helix = Math.sin((y / 3.4) * Math.PI * 2 + Math.atan2(dz, dx) * 1.5);
          const isCord = helix > 0.56;
          setVox(g, cx + dx, y, cz + dz, isCord ? rawCord(cx + dx, y, cz + dz) : leather(cx + dx, y, cz + dz), isCord ? MAT.FABRIC : MAT.LEATHER);
        }
      }
    }
  }

  // Subtle Emerald Bough carved green-lacquer & brass alignment band on mid-shaft (y = 35..39)
  for (let y = 35; y <= 39; y += 1) {
    const cx = Math.round(axeHaftCenterX(y));
    const isRim = y === 35 || y === 39;
    discVox(g, cx, y, cz, 2.5, 1.9, isRim ? brass : emerald, isRim ? MAT.BRASS : MAT.GLAZE);
  }

  // Upper dark-olive leather choke grip wrap (y = 43..56) -> secondaryVox at y = 49
  for (let y = 43; y <= 56; y += 1) {
    const cx = Math.round(axeHaftCenterX(y));
    const isRing = y === 43 || y === 56;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if ((dx * dx) / 7.5 + (dz * dz) / 4.2 > 1.02) continue;
        if (isRing) {
          setVox(g, cx + dx, y, cz + dz, brassDark(cx + dx, y, cz + dz), MAT.BRASS);
        } else {
          const helix = Math.sin((y / 3.2) * Math.PI * 2 - Math.atan2(dz, dx) * 1.5);
          const isCord = helix > 0.6;
          setVox(g, cx + dx, y, cz + dz, isCord ? rawCord(cx + dx, y, cz + dz) : leatherOlive(cx + dx, y, cz + dz), isCord ? MAT.FABRIC : MAT.LEATHER);
        }
      }
    }
  }

  // Heavy Riveted Brass Overstrike Collar protecting upper haft neck (y = 63..72)
  const hcx = 18;
  for (let y = 63; y <= 72; y += 1) {
    const cx = Math.round(axeHaftCenterX(y));
    const isTrim = y === 63 || y === 64 || y === 71 || y === 72;
    discVox(g, cx, y, cz, 2.85, 2.25, isTrim ? brassDark : brass, MAT.BRASS);
    if (y === 65 || y === 68 || y === 70) {
      setVox(g, cx + 3, y, cz, iron(cx + 3, y, cz), MAT.IRON);
      setVox(g, cx - 3, y, cz, iron(cx - 3, y, cz), MAT.IRON);
      setVox(g, cx, y, cz + 2, steel(cx, y, cz + 2), MAT.STEEL);
      setVox(g, cx, y, cz - 2, steel(cx, y, cz - 2), MAT.STEEL);
    }
  }

  // Broad-Bit Double-Bevel Forged Felling Axe Head (y = 64..90)
  // Heavy forged-iron eye & socket cheek housing (x = hcx - 5 .. hcx + 5, y = 72..84)
  for (let y = 72; y <= 84; y += 1) {
    for (let x = hcx - 5; x <= hcx + 5; x += 1) {
      const dx = x - hcx;
      const hz = Math.abs(dx) <= 3 ? 3 : 2.5;
      for (let z = Math.floor(cz - hz); z <= Math.ceil(cz + hz); z += 1) {
        if (Math.abs(z - cz) === 3 && Math.abs(dx) >= 4) continue;
        setVox(g, x, y, z, (y === 72 || y === 84) ? steel(x, y, z) : iron(x, y, z), (y === 72 || y === 84) ? MAT.STEEL : MAT.IRON);
      }
    }
  }
  // Keep exposed wooden oak endgrain + brass locking wedge visible inside eye top (y = 85..86)
  boxVox(g, hcx - 2, 84, cz - 1, hcx + 2, 86, cz + 1, oakEnd, MAT.ENDGRAIN);
  boxVox(g, hcx, 84, cz - 1, hcx, 87, cz + 1, brass, MAT.BRASS);

  // Heavy flared rear driving poll (-X side: x = hcx - 10 .. hcx - 5, y = 73..83)
  for (let x = hcx - 10; x <= hcx - 5; x += 1) {
    const t = (hcx - 5 - x) / 5; // 0 = eye, 1 = striking poll face
    const halfY = 5.2 - t * 0.4 + (t > 0.7 ? 0.5 : 0);
    const halfZ = 2.6 - t * 0.3;
    for (let y = Math.round(78 - halfY); y <= Math.round(78 + halfY); y += 1) {
      for (let z = Math.round(cz - halfZ); z <= Math.round(cz + halfZ); z += 1) {
        const isFace = x <= hcx - 9;
        setVox(g, x, y, z, isFace ? steel(x, y, z) : iron(x, y, z), isFace ? MAT.STEEL : MAT.IRON);
      }
    }
  }

  // Broad flared double-bevel cutting bit (+X side: x = hcx + 4 .. hcx + 28, sweeping y = 65..91)
  for (let x = hcx + 4; x <= hcx + 28; x += 1) {
    const t = (x - (hcx + 4)) / 24; // 0 = eye shoulder, 1 = far convex cutting edge
    // Classic sweeping felling bit silhouette expanding symmetrically + subtle lower beard curve
    const yTop = 83 + Math.pow(t, 1.15) * 7.8;
    const yBot = 72.5 - Math.pow(t, 1.05) * 7.6;
    // Convex curved cutting bit front edge profile
    const midY = (yTop + yBot) * 0.5;
    const spanY = Math.max(1, (yTop - yBot) * 0.5);

    for (let y = Math.floor(yBot); y <= Math.ceil(yTop); y += 1) {
      const ny = (y - midY) / spanY; // -1 .. +1
      // Bow the front cutting edge outward in the middle and curve gracefully back at toe & heel
      const edgeMaxT = 1.0 - 0.14 * ny * ny;
      if (t > edgeMaxT + 0.015) continue;

      const relToEdge = Math.max(0, edgeMaxT - t); // 0 = razor edge, ~0.9 = eye shoulder
      // True symmetric double-bevel wedge thickness along Z (tapers from 5 vox thick to 1 vox sharp edge!)
      const halfZ = relToEdge > 0.55 ? 2.4 : relToEdge > 0.25 ? 1.5 : relToEdge > 0.08 ? 0.85 : 0.35;
      const izMax = Math.floor(halfZ);

      for (let dz = -izMax; dz <= izMax; dz += 1) {
        const z = cz + dz;
        let col;
        let mat;
        if (relToEdge <= 0.11) {
          // Razor-bright convex honed edge
          col = edgeBright(x, y, z);
          mat = MAT.STEEL;
        } else if (relToEdge <= 0.32) {
          // Wide satin brushed steel primary bevel
          col = steel(x, y, z);
          mat = MAT.STEEL;
        } else {
          // Forge-blackened hammered iron cheek with angled Emerald Bough twin-leaf emblem
          const stemLine = Math.abs(ny + (t - 0.39) * 0.65) < 0.075 && t >= 0.24 && t <= 0.54;
          const upperLeaf =
            t >= 0.28 && t <= 0.44 &&
            Math.hypot((t - 0.36) * 6.5, (ny - 0.24) * 3.8) <= 0.85;
          const lowerLeaf =
            t >= 0.36 && t <= 0.52 &&
            Math.hypot((t - 0.44) * 6.5, (ny + 0.24) * 3.8) <= 0.85;
          const isBrassStem = Math.abs(dz) === izMax && stemLine;
          const isLeaf = Math.abs(dz) === izMax && (upperLeaf || lowerLeaf);
          if (isBrassStem) {
            col = brass(x, y, z);
            mat = MAT.BRASS;
          } else if (isLeaf) {
            col = emerald(x, y, z);
            mat = MAT.GLAZE;
          } else {
            col = iron(x, y, z);
            mat = MAT.IRON;
          }
        }
        setVox(g, x, y, z, col, mat);
      }
    }
  }

  return {
    grid: g,
    gripVox: [Math.round(axeHaftCenterX(20)), 20, cz],
    secondaryVox: [Math.round(axeHaftCenterX(49)), 49, cz],
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 4. Deepwell Riveted Crystal-Sensor Mining Pickaxe (`tl_udk_deepwell_crystal_pickaxe`)
//    Miner, two-handed, right. 8 materials: timber, iron, forged_metal, brass,
//    fur, fabric, glass, emissive_rune.
// ============================================================================
function deepwellCrystalPickaxe(vs) {
  const g = createWeaponGrid(60, 94, 20, vs);
  const cx = 30;
  const cz = 10;

  const ash = pTimber(0xb4966e, 0.10);
  const ashDark = pTimber(0x886b49, 0.10);
  const iron = pMetal(0x353942, 0.11);
  const ironDark = pMetal(0x272a31, 0.10);
  const steel = pMetal(0x8f9aaa, 0.09);
  const edgeBright = pMetal(0xd0d8e4, 0.06);
  const brass = pMetal(0xd19b3e, 0.09);
  const brassDark = pMetal(0x8e6322, 0.10);
  const leather = pLeather(0x463126, 0.10);
  const twine = pFabric(0x8e7250, 0.09);
  const quartzCyan = pGlaze(0x5ae2ee, 0.08);
  const glowCyan = 0x26f0e6;
  const glowBright = 0xb4fffa;

  // Grounded octagonal forged-iron heel cap & butt-ferrule (y = 0..7)
  for (let y = 0; y <= 7; y += 1) {
    const rx = y <= 1 ? 3.2 : y <= 4 ? 2.6 : 2.8;
    const rz = y <= 1 ? 2.4 : 2.1;
    discVox(g, cx, y, cz, rx, rz, y === 6 ? brass : iron, y === 6 ? MAT.BRASS : MAT.IRON);
  }
  setVox(g, cx - 2, 4, cz + 2, brass(cx - 2, 4, cz + 2), MAT.BRASS);
  setVox(g, cx + 2, 4, cz + 2, brass(cx + 2, 4, cz + 2), MAT.BRASS);
  setVox(g, cx - 2, 4, cz - 2, brass(cx - 2, 4, cz - 2), MAT.BRASS);
  setVox(g, cx + 2, 4, cz - 2, brass(cx + 2, 4, cz - 2), MAT.BRASS);

  // Stout oval braced ash shaft (y = 7..82)
  for (let y = 7; y <= 82; y += 1) {
    const rx = y >= 68 ? 2.8 : 2.4;
    const rz = y >= 68 ? 2.0 : 1.75;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.03) continue;
        const grain = Math.abs(Math.sin(dx * 1.8 + y * 0.12)) > 0.72;
        setVox(g, cx + dx, y, cz + dz, grain ? ashDark(cx + dx, y, cz + dz) : ash(cx + dx, y, cz + dz), MAT.TIMBER);
      }
    }
  }

  // Lower ribbed dark leather grip (y = 11..28) -> primary gripVox at y = 20
  sculptWrappedGrip(g, cx, cz, 11, 28, 2.55, {
    baseHex: 0x422d22,
    wrapHex: 0x9c7244,
    bandHex: 0x2a1d16,
    ferruleHex: 0xc9963a,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
    midBand: false,
  });

  // Upper stitched choke leather grip (y = 43..55) -> secondaryVox at y = 49
  sculptWrappedGrip(g, cx, cz, 43, 55, 2.5, {
    baseHex: 0x3b2c25,
    wrapHex: 0x8d6c47,
    bandHex: 0x251a15,
    ferruleHex: 0x626975,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.1,
    midBand: false,
  });

  // Twin riveted forged-iron langet side-braces strapping the ash shaft (y = 58..75)
  for (const side of [-1, 1]) {
    const lx = cx + side * 3;
    boxVox(g, lx, 58, cz - 1, lx, 75, cz + 1, iron, MAT.IRON);
    // Brass binding collar at bottom of langets
    if (side === 1) {
      discVox(g, cx, 58, cz, 3.2, 2.2, brassDark, MAT.BRASS);
    }
    for (const ry of [61, 65, 69, 73]) {
      setVox(g, lx + side, ry, cz, brass(lx + side, ry, cz), MAT.BRASS);
      setVox(g, lx, ry, cz + 2, brass(lx, ry, cz + 2), MAT.BRASS);
      setVox(g, lx, ry, cz - 2, brass(lx, ry, cz - 2), MAT.BRASS);
    }
  }

  // Heavy riveted central socket eye collar (cx - 6 .. cx + 6, y = 73..83, z = cz - 4 .. cz + 4)
  for (let y = 73; y <= 83; y += 1) {
    const isFlange = y === 73 || y === 74 || y === 82 || y === 83;
    const hw = isFlange ? 6 : 5;
    const hz = isFlange ? 4 : 3;
    for (let z = cz - hz; z <= cz + hz; z += 1) {
      for (let x = cx - hw; x <= cx + hw; x += 1) {
        if (Math.abs(x - cx) === hw && Math.abs(z - cz) === hz) continue;
        setVox(g, x, y, z, isFlange ? ironDark(x, y, z) : iron(x, y, z), MAT.IRON);
      }
    }
  }
  // Brass cheek trim ribs & corner rivets on socket collar
  for (const sideZ of [-1, 1]) {
    boxVox(g, cx - 4, 75, cz + sideZ * 4, cx + 4, 75, cz + sideZ * 4, brassDark, MAT.BRASS);
    boxVox(g, cx - 4, 81, cz + sideZ * 4, cx + 4, 81, cz + sideZ * 4, brassDark, MAT.BRASS);
    for (const sx of [-4, 4]) {
      setVox(g, cx + sx, 74, cz + sideZ * 4, brass(cx + sx, 74, cz + sideZ * 4), MAT.BRASS);
      setVox(g, cx + sx, 82, cz + sideZ * 4, brass(cx + sx, 82, cz + sideZ * 4), MAT.BRASS);
    }
  }

  // Forward (+X) curved heavy forged-steel piercing pick horn (strictly 6-connected!)
  const fwdPts = [
    { x: cx + 5, y: 78.5, z: cz, ry: 2.6, rz: 2.4 },
    { x: cx + 11, y: 78.0, z: cz, ry: 2.2, rz: 2.0 },
    { x: cx + 17, y: 75.5, z: cz, ry: 1.7, rz: 1.5 },
    { x: cx + 22, y: 72.0, z: cz, ry: 1.15, rz: 1.05 },
    { x: cx + 26, y: 68.0, z: cz, ry: 0.75, rz: 0.7 },
  ];
  let prevFx = Math.round(fwdPts[0].x);
  let prevFy = Math.round(fwdPts[0].y);
  for (let seg = 0; seg < fwdPts.length - 1; seg += 1) {
    const a = fwdPts[seg];
    const b = fwdPts[seg + 1];
    const n = Math.max(10, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 3.0));
    for (let i = 0; i <= n; i += 1) {
      const lt = i / n;
      const gt = (seg + lt) / (fwdPts.length - 1);
      const px = a.x + (b.x - a.x) * lt;
      const py = a.y + (b.y - a.y) * lt;
      const ry = a.ry + (b.ry - a.ry) * lt;
      const rz = a.rz + (b.rz - a.rz) * lt;
      const ix = Math.round(px);
      const iy = Math.round(py);
      if (ix !== prevFx) {
        setVox(g, ix, prevFy, cz, gt > 0.74 ? edgeBright(ix, prevFy, cz) : steel(ix, prevFy, cz), MAT.STEEL);
      }
      if (iy !== prevFy) {
        setVox(g, ix, iy, cz, gt > 0.74 ? edgeBright(ix, iy, cz) : steel(ix, iy, cz), MAT.STEEL);
      }
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
          const d = Math.abs(dy) / Math.max(0.5, ry) + Math.abs(dz) / Math.max(0.5, rz);
          if (d <= 1.2) {
            const yy = iy + dy;
            const zz = cz + dz;
            const isTip = gt > 0.78 || (dy <= -ry + 0.65 && dz === 0);
            const isSpine = dy >= Math.floor(ry) && dz === 0 && gt < 0.74;
            const col = isTip ? edgeBright(ix, yy, zz) : isSpine ? ironDark(ix, yy, zz) : steel(ix, yy, zz);
            const mat = isSpine ? MAT.IRON : MAT.STEEL;
            setVox(g, ix, yy, zz, col, mat);
          }
        }
      }
      prevFx = ix;
      prevFy = iy;
    }
  }
  // Sharp final hardened point strictly 6-connected to (cx + 26, 68, cz)
  setVox(g, cx + 27, 68, cz, edgeBright(cx + 27, 68, cz), MAT.STEEL);
  setVox(g, cx + 27, 67, cz, edgeBright(cx + 27, 67, cz), MAT.STEEL);

  // Rear (-X) curved heavy rock-splitting chisel / mattock-pick blade (strictly 6-connected!)
  const rearPts = [
    { x: cx - 5, y: 78.5, z: cz, ry: 2.5, rz: 2.4 },
    { x: cx - 11, y: 77.8, z: cz, ry: 2.0, rz: 2.2 },
    { x: cx - 17, y: 75.0, z: cz, ry: 1.5, rz: 2.4 },
    { x: cx - 22, y: 71.8, z: cz, ry: 1.05, rz: 2.7 },
    { x: cx - 25, y: 69.0, z: cz, ry: 0.6, rz: 3.0 },
  ];
  let prevRx = Math.round(rearPts[0].x);
  let prevRy = Math.round(rearPts[0].y);
  for (let seg = 0; seg < rearPts.length - 1; seg += 1) {
    const a = rearPts[seg];
    const b = rearPts[seg + 1];
    const n = Math.max(10, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 3.0));
    for (let i = 0; i <= n; i += 1) {
      const lt = i / n;
      const gt = (seg + lt) / (rearPts.length - 1);
      const px = a.x + (b.x - a.x) * lt;
      const py = a.y + (b.y - a.y) * lt;
      const ry = a.ry + (b.ry - a.ry) * lt;
      const rz = a.rz + (b.rz - a.rz) * lt;
      const ix = Math.round(px);
      const iy = Math.round(py);
      if (ix !== prevRx) {
        const izMax = Math.ceil(rz);
        boxVox(g, ix, prevRy, cz - izMax, ix, prevRy, cz + izMax, gt > 0.78 ? edgeBright : steel, MAT.STEEL);
      }
      if (iy !== prevRy) {
        const izMax = Math.ceil(rz);
        boxVox(g, ix, iy, cz - izMax, ix, iy, cz + izMax, gt > 0.78 ? edgeBright : steel, MAT.STEEL);
      }
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
          if (Math.abs(dy) <= ry + 0.18 && Math.abs(dz) <= rz + 0.18) {
            const yy = iy + dy;
            const zz = cz + dz;
            const isBevel = gt > 0.78 || dy <= -ry + 0.65;
            const isRidge = dy >= Math.floor(ry) && gt < 0.72;
            const col = isBevel ? edgeBright(ix, yy, zz) : isRidge ? ironDark(ix, yy, zz) : steel(ix, yy, zz);
            setVox(g, ix, yy, zz, col, isRidge ? MAT.IRON : MAT.STEEL);
          }
        }
      }
      prevRx = ix;
      prevRy = iy;
    }
  }

  // Crowning Four-Claw Forged Brass Crystal Socket & Glowing Cyan Mineral-Sensor Spire (y = 83..92)
  boxVox(g, cx - 3, 83, cz - 3, cx + 3, 84, cz + 3, brassDark, MAT.BRASS);
  discVox(g, cx, 85, cz, 3.0, 3.0, brass, MAT.BRASS);
  // Four angled forged-brass claw prongs cradling the crystal spire
  for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    lineVox(g, [cx + dx, 84, cz + dz], [cx + dx, 88, cz + dz], brass, MAT.BRASS);
    setVox(g, cx + Math.sign(dx), 88, cz + Math.sign(dz), brass(cx + dx, 88, cz + dz), MAT.BRASS);
  }
  // Faceted glowing cyan mineral-sensor crystal core + translucent quartz shoulders
  boxVox(g, cx - 1, 85, cz - 1, cx + 1, 89, cz + 1, glowCyan, MAT.EMISSIVE);
  for (const [sx, sz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    setVox(g, cx + sx * 2, 86, cz + sz * 2, quartzCyan(cx + sx * 2, 86, cz + sz * 2), MAT.QUARTZ);
    setVox(g, cx + sx * 2, 87, cz + sz * 2, quartzCyan(cx + sx * 2, 87, cz + sz * 2), MAT.QUARTZ);
  }
  // Tapered crystalline spire tip
  boxVox(g, cx - 1, 90, cz - 1, cx + 1, 90, cz + 1, quartzCyan, MAT.QUARTZ);
  setVox(g, cx, 90, cz, glowBright, MAT.EMISSIVE);
  setVox(g, cx, 91, cz, glowBright, MAT.EMISSIVE);
  setVox(g, cx, 92, cz, glowCyan, MAT.EMISSIVE);

  // Brass mineral-resonance conductor wires linking bezel down onto front/back sensor pips
  for (const sideZ of [-1, 1]) {
    lineVox(g, [cx, 84, cz + sideZ * 3], [cx, 78, cz + sideZ * 4], brass, MAT.BRASS);
    boxVox(g, cx - 1, 77, cz + sideZ * 4, cx + 1, 79, cz + sideZ * 4, brassDark, MAT.BRASS);
    setVox(g, cx, 78, cz + sideZ * 4, glowCyan, MAT.EMISSIVE);
    setVox(g, cx, 78, cz + sideZ * 3, glowCyan, MAT.EMISSIVE);
  }

  return {
    grid: g,
    gripVox: [cx, 20, cz],
    secondaryVox: [cx, 49, cz],
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. Astral Monastery Brass Cartographic Surveying Dividers (`tl_ast_scholar_brass_dividers`)
//    Scholar, one-handed, right. 6 materials: brass, forged_metal, iron,
//    ashlar (ivory ticks), glass, emissive_rune.
// ============================================================================
function scholarBrassDividers(vs) {
  const g = createWeaponGrid(40, 46, 16, vs);
  const cx = 20;
  const cz = 8;

  const brass = pMetal(0xdcb04c, 0.08);
  const brassBright = pMetal(0xf0cb6a, 0.06);
  const bronze = pMetal(0x9a6d28, 0.10);
  const iron = pMetal(0x3a3f49, 0.10);
  const steel = pMetal(0xc2ccd8, 0.07);
  const ivory = pBone(0xe7dec6, 0.06);
  const sapphireShell = pGlaze(0x3c7ce8, 0.07);
  const sapphireGlow = 0x2f88ff;
  const sapphireCore = 0xa8e0ff;

  // Twin symmetric bowed fluted brass legs grounded solidly on blued-steel needle points (y = 0..34)
  for (const side of [-1, 1]) {
    // 2x2 grounded steel needle foot so LOD1 preserves minY === 0 cleanly
    const footX = cx + side * 12;
    boxVox(g, footX - (side < 0 ? 0 : 1), 0, cz - 1, footX + (side < 0 ? 1 : 0), 1, cz + 1, steel, MAT.STEEL);
    // Tapered hardened steel point rising to ankle ferrule
    const legPts = [
      { x: footX, y: 1.5, z: cz, r: 0.9 },
      { x: cx + side * 11.2, y: 6.5, z: cz, r: 1.15 },
      { x: cx + side * 10.6, y: 14, z: cz, r: 1.45 },
      { x: cx + side * 9.0, y: 22, z: cz, r: 1.65 },
      { x: cx + side * 6.0, y: 29, z: cz, r: 1.8 },
      { x: cx + side * 3.0, y: 34, z: cz, r: 2.0 },
    ];
    sculptTaperedTube(
      g,
      legPts,
      (gt, x, y, z) => {
        if (gt < 0.14) return steel(x, y, z);
        if (gt >= 0.14 && gt < 0.22) return bronze(x, y, z);
        return (z === cz + 1 || z === cz - 1) ? brassBright(x, y, z) : brass(x, y, z);
      },
      (gt) => (gt < 0.14 ? MAT.STEEL : MAT.BRASS)
    );
    // Dark bronze recessed inner flute along inside leg curve for rich depth
    lineVox(g, [cx + side * 10, 8, cz], [cx + side * 5, 31, cz], bronze, MAT.BRASS);
    // Flanged brass ankle collar above steel point
    discVox(g, cx + side * 11, 7, cz, 1.75, 1.5, bronze, MAT.BRASS);
    discVox(g, cx + side * 11, 8, cz, 1.65, 1.4, brassBright, MAT.BRASS);
  }

  // Sweeping Smooth Graduated Brass Vernier Arc bridging cleanly between both legs (y = 15..18)
  const arcSteps = 60;
  let prevAx = null;
  let prevAy = null;
  for (let i = 0; i <= arcSteps; i += 1) {
    const t = i / arcSteps;
    const ang = -0.78 + t * 1.56;
    const ix = Math.round(cx + Math.sin(ang) * 14.5);
    const iy = Math.round(30.0 - Math.cos(ang) * 14.8);
    if (prevAx !== null && (ix !== prevAx || iy !== prevAy)) {
      boxVox(g, ix, prevAy, cz - 1, ix, prevAy + 1, cz + 1, brass, MAT.BRASS);
    }
    const isTick = i % 5 === 0;
    const isMajor = i % 10 === 0;
    boxVox(g, ix, iy, cz - 1, ix, iy + 1, cz + 1, brass, MAT.BRASS);
    if (isTick) {
      setVox(g, ix, iy, cz + 1, isMajor ? ivory(ix, iy, cz + 1) : steel(ix, iy, cz + 1), isMajor ? MAT.BONE : MAT.STEEL);
      setVox(g, ix, iy, cz - 1, isMajor ? ivory(ix, iy, cz - 1) : steel(ix, iy, cz - 1), isMajor ? MAT.BONE : MAT.STEEL);
    }
    prevAx = ix;
    prevAy = iy;
  }

  // Threaded Brass Sliding Clamp Box & Knurled Locking Thumb-Screw on right vernier leg (cx + 9, y = 16)
  boxVox(g, cx + 8, 15, cz - 2, cx + 11, 18, cz + 2, bronze, MAT.BRASS);
  boxVox(g, cx + 12, 16, cz - 1, cx + 13, 17, cz + 1, iron, MAT.IRON);
  discVox(g, cx + 14, 16, cz, 1.4, 1.4, brassBright, MAT.BRASS);
  discVox(g, cx + 14, 17, cz, 1.4, 1.4, brassBright, MAT.BRASS);
  setVox(g, cx + 10, 16, cz + 3, brassBright(cx + 10, 16, cz + 3), MAT.BRASS);
  setVox(g, cx + 10, 16, cz - 3, brassBright(cx + 10, 16, cz - 3), MAT.BRASS);

  // Delicate upper astral tie-strut bar with central silver calibration bead (y = 25..26)
  lineVox(g, [cx - 7, 26, cz], [cx + 7, 26, cz], bronze, MAT.BRASS);
  boxVox(g, cx - 1, 25, cz - 1, cx + 1, 27, cz + 1, steel, MAT.STEEL);
  setVox(g, cx, 26, cz + 1, sapphireGlow, MAT.EMISSIVE);
  setVox(g, cx, 26, cz - 1, sapphireGlow, MAT.EMISSIVE);

  // Ornate Machined Circular Brass Rosette Hinge Wheel (centered at cx, 35)
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.25) {
        const ang = Math.atan2(dy, dx);
        const isScallop = d >= 4.4 && Math.sin(ang * 8) > 0.35;
        const isRing = d >= 3.2 && d < 4.4;
        const isCross = d < 3.2 && (Math.abs(dx) === 0 || Math.abs(dy) === 0);
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.abs(dz) === 2 && d > 4.0) continue;
          const col = isScallop
            ? brassBright(cx + dx, 35 + dy, cz + dz)
            : isRing
              ? bronze(cx + dx, 35 + dy, cz + dz)
              : isCross
                ? steel(cx + dx, 35 + dy, cz + dz)
                : brass(cx + dx, 35 + dy, cz + dz);
          setVox(g, cx + dx, 35 + dy, cz + dz, col, isCross ? MAT.STEEL : MAT.BRASS);
        }
      }
    }
  }

  // Glowing Sapphire Calibration Bead recessed cleanly 2+ vox deep through BOTH +Z and -Z faces
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) {
        const col = dx === 0 && dy === 0 ? sapphireCore : sapphireGlow;
        boxVox(g, cx + dx, 35 + dy, cz - 2, cx + dx, 35 + dy, cz + 2, col, MAT.EMISSIVE);
      } else {
        setVox(g, cx + dx, 35 + dy, cz + 2, sapphireShell(cx + dx, 35 + dy, cz + 2), MAT.QUARTZ);
        setVox(g, cx + dx, 35 + dy, cz - 2, sapphireShell(cx + dx, 35 + dy, cz - 2), MAT.QUARTZ);
      }
    }
  }
  setVox(g, cx, 35, cz + 3, sapphireCore, MAT.EMISSIVE);
  setVox(g, cx, 35, cz - 3, sapphireCore, MAT.EMISSIVE);

  // Turned Brass Finial Collar & Openwork Rounded Scroll Ring at crown (y = 40..45)
  cylY(g, cx, cz, 39, 41, (t) => 2.1 - t * 0.6, (_x, y, z) => (y === 40 ? silverTick(y) : brass(cx, y, z)), (t) => (t > 0.3 && t < 0.7 ? MAT.STEEL : MAT.BRASS));
  ring6(g, cx, 42.6, cz, 2.1, [1, 0, 0], [0, 1, 0], (_a, x, y, z) => brassBright(x, y, z), MAT.BRASS, 0.58, 36);
  boxVox(g, cx - 1, 41, cz - 1, cx + 1, 41, cz + 1, bronze, MAT.BRASS);

  return {
    grid: g,
    gripVox: [cx + 5, 29, cz],
    secondaryVox: null,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };

  function silverTick() {
    return steel(cx, 40, cz);
  }
}

// ============================================================================
// 6. Tavern Master Cook Hammered Copper Stew Ladle (`tl_tvn_master_cook_copper_ladle`)
//    Cook, one-handed, right. 5 materials: brass (copper), forged_metal (tin lining),
//    iron, timber, endgrain.
// ============================================================================
function masterCookCopperLadle(vs) {
  const g = createWeaponGrid(34, 66, 30, vs);
  const cx = 17;
  const zStem = 8;

  const copper = pMetal(0xc96e3c, 0.08);
  const copperBright = pMetal(0xe08d56, 0.06);
  const copperDark = pMetal(0x9a4b26, 0.08);
  const tinLining = pMetal(0xd0d7de, 0.07);
  const tinShade = pMetal(0xa8b2bc, 0.08);
  const iron = pMetal(0x353942, 0.10);
  const ironEdge = pMetal(0x525966, 0.08);
  const oak = pTimber(0x8a542d, 0.09);
  const oakDark = pTimber(0x59341a, 0.09);
  const oakEnd = pEndgrain(0xab7446, 0.08);

  // Lustrous hammered dimple copper shading helper (soft planished cookware wave)
  const hammeredCopper = (x, y, z) => {
    const dimple = Math.sin(x * 1.15 + Math.cos(y * 1.0) * 1.3) * Math.cos(y * 1.1 + z * 0.95);
    if (dimple > 0.68) return copperBright(x, y, z);
    if (dimple < -0.68) return copperDark(x, y, z);
    return copper(x, y, z);
  };

  // Grounded Curved Wrought-Iron Shepherd's Hanging Hook at base (y = 0..10)
  // Flat 2-vox grounded bottom curve so LOD1 preserves minY === 0 cleanly
  const hookPts = [
    { x: cx - 3, y: 5.5, z: zStem, r: 0.9 },
    { x: cx - 4.5, y: 3.0, z: zStem, r: 1.0 },
    { x: cx - 2.5, y: 1.0, z: zStem, r: 1.15 },
    { x: cx + 1.5, y: 1.0, z: zStem, r: 1.15 },
    { x: cx + 3.2, y: 3.5, z: zStem, r: 1.1 },
    { x: cx + 1.8, y: 6.5, z: zStem, r: 1.15 },
    { x: cx, y: 8.5, z: zStem, r: 1.3 },
  ];
  sculptTaperedTube(g, hookPts, (_gt, x, y, z) => (y <= 1 ? ironEdge(x, y, z) : iron(x, y, z)), MAT.IRON);
  boxVox(g, cx - 2, 0, zStem - 1, cx + 2, 1, zStem + 1, iron, MAT.IRON);
  // Decorative curled iron hook finial ball
  setVox(g, cx - 3, 6, zStem, copperBright(cx - 3, 6, zStem), MAT.BRASS);

  // Brass end-ferrule linking hanging hook solidly into oak handle (y = 8..10)
  discVox(g, cx, 8, zStem, 2.0, 2.0, copperDark, MAT.BRASS);
  discVox(g, cx, 9, zStem, 2.25, 2.25, copper, MAT.BRASS);
  discVox(g, cx, 10, zStem, 2.3, 2.3, copperBright, MAT.BRASS);

  // Turned & Carved Oak Chef's Barrel-Profile Handle (y = 11..29)
  for (let y = 11; y <= 29; y += 1) {
    const t = (y - 11) / 18;
    const isRing = y === 12 || y === 16 || y === 24 || y === 28;
    const r = 1.9 + Math.sin(t * Math.PI) * 0.78 + (isRing ? 0.28 : 0);
    discVox(
      g,
      cx,
      y,
      zStem,
      r,
      r,
      (x, yy, z) => {
        if (isRing) return oakEnd(x, yy, z);
        const grain = Math.abs(Math.sin((x - cx) * 1.9 + yy * 0.16)) > 0.72;
        return grain ? oakDark(x, yy, z) : oak(x, yy, z);
      },
      isRing ? MAT.ENDGRAIN : MAT.TIMBER
    );
  }

  // Heavy Stepped Riveted Forged-Iron Bolster Collar (y = 29..34)
  for (let y = 29; y <= 34; y += 1) {
    const r = y === 29 || y === 34 ? 2.5 : 2.15;
    discVox(g, cx, y, zStem, r, r, iron, MAT.IRON);
  }
  // Four proud domed copper/brass rivets around bolster
  for (const [dx, dz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
    setVox(g, cx + dx, 31, zStem + dz, copperBright(cx + dx, 31, zStem + dz), MAT.BRASS);
    setVox(g, cx + dx, 32, zStem + dz, copper(cx + dx, 32, zStem + dz), MAT.BRASS);
  }

  // Sturdy flattened forged-iron stem curving smoothly up & toward ladle bowl (y = 34..56)
  const stemPts = [
    { x: cx, y: 34, z: zStem, rx: 1.5, ry: 0.7, rz: 1.2 },
    { x: cx, y: 41, z: zStem, rx: 1.4, ry: 0.7, rz: 1.15 },
    { x: cx, y: 48, z: zStem + 0.8, rx: 1.4, ry: 0.7, rz: 1.2 },
    { x: cx, y: 56, z: zStem + 1.4, rx: 1.5, ry: 0.7, rz: 1.25 },
  ];
  sweepOctStrip(
    g,
    stemPts,
    (gt, x, y, z) => (gt > 0.36 && gt < 0.44 ? copperBright(x, y, z) : iron(x, y, z)),
    (gt) => (gt > 0.36 && gt < 0.44 ? MAT.BRASS : MAT.IRON)
  );
  // Decorative thumb-rest copper collar mid-stem (y = 40..42)
  boxVox(g, cx - 2, 40, zStem - 1, cx + 2, 42, zStem + 1, copper, MAT.BRASS);
  setVox(g, cx, 41, zStem + 1, copperBright(cx, 41, zStem + 1), MAT.BRASS);

  // Deep Hollowed Hammered Copper Stew Bowl (EMPTY dry vessel — zero static liquid!)
  // Bowl hemisphere center at (cx, 59, zBowl) with outer radius 9.4, rim level at y = 59..60
  const zBowl = 18;
  const byRim = 59;
  const rOut = 9.4;
  const rIn = 7.3;

  for (let y = byRim - Math.ceil(rOut) - 1; y <= byRim + 1; y += 1) {
    for (let z = zBowl - Math.ceil(rOut) - 2; z <= zBowl + Math.ceil(rOut) + 2; z += 1) {
      for (let x = cx - Math.ceil(rOut) - 2; x <= cx + Math.ceil(rOut) + 2; x += 1) {
        const dx = x - cx;
        const dy = y - byRim;
        const dz = z - zBowl;
        // Subtle smooth pour-spout flare along X right at the upper rim (y >= byRim - 1)
        const spoutBoost = y >= byRim - 1 && Math.abs(dz) <= 1.8 && Math.abs(dx) > 7.0 ? 0.85 : 0;
        const rLocalOut = rOut + spoutBoost;
        const rLocalIn = rIn + spoutBoost * 0.55;
        const d = Math.hypot(dx / (1 + spoutBoost * 0.1), dy * 0.92, dz);

        if (y <= byRim) {
          if (d < rLocalIn - 0.1) {
            if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
              g.clear(x, y, z);
            }
          } else if (d <= rLocalOut) {
            // Bright tin-lined interior wall vs hammered copper exterior wall
            const isRim = y >= byRim - 1 && d >= rLocalIn + 0.5;
            const isInner = d < rLocalIn + 0.95 && y < byRim;
            if (isRim) {
              setVox(g, x, y, z, copperBright(x, y, z), MAT.BRASS);
            } else if (isInner) {
              setVox(g, x, y, z, d < rLocalIn + 0.45 ? tinLining(x, y, z) : tinShade(x, y, z), MAT.STEEL);
            } else {
              setVox(g, x, y, z, hammeredCopper(x, y, z), MAT.BRASS);
            }
          }
        }
      }
    }
  }
  // Smooth rolled burnished copper lip ring flush on top of rim (y = byRim)
  for (let z = zBowl - 10; z <= zBowl + 10; z += 1) {
    for (let x = cx - 11; x <= cx + 11; x += 1) {
      const dx = x - cx;
      const dz = z - zBowl;
      const spoutBoost = Math.abs(dz) <= 1.8 && Math.abs(dx) > 7.0 ? 0.85 : 0;
      const d = Math.hypot(dx / (1 + spoutBoost * 0.1), dz);
      if (d >= rIn + spoutBoost * 0.55 && d <= rOut - 0.2 + spoutBoost) {
        setVox(g, x, byRim, z, copperBright(x, byRim, z), MAT.BRASS);
      }
    }
  }

  // Riveted Forged-Iron Y-Gusset Saddle Strap locking stem firmly onto rear & underbelly of copper bowl
  // Solidly bridges stem at (cx, 54..59, zStem + 1) right into bowl outer rear rim (cx, 58, zBowl - 8.5)
  boxVox(g, cx - 2, 55, zStem, cx + 2, 59, zBowl - 8, iron, MAT.IRON);
  boxVox(g, cx - 1, 56, zStem, cx + 1, 58, zBowl - 8, ironEdge, MAT.IRON);
  // Central iron spine strap hugging down rear wall toward bottom belly center (stays flush <= byRim!)
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const ang = 0.04 + t * 1.02;
    const sz = zBowl - Math.cos(ang) * (rOut + 0.1);
    const sy = byRim - Math.sin(ang) * (rOut / 0.92 + 0.1);
    boxVox(g, cx - 1, sy, sz, cx + 1, sy, sz, iron, MAT.IRON);
    if (i === 4 || i === 12 || i === 20) {
      setVox(g, cx, sy, sz - 0.6, copperBright(cx, sy, sz), MAT.BRASS);
    }
  }
  // Twin diagonal flared Y-ears wrapping left/right around rear upper rim cheeks
  for (const s of [-1, 1]) {
    lineVox(g, [cx + s * 1, 57, zBowl - 9], [cx + s * 5, 57, zBowl - 8], iron, MAT.IRON);
    lineVox(g, [cx + s * 1, 58, zBowl - 9], [cx + s * 5, 58, zBowl - 8], iron, MAT.IRON);
    setVox(g, cx + s * 4, 57, zBowl - 9, copperBright(cx + s * 4, 57, zBowl - 9), MAT.BRASS);
  }
  // Re-clear inner bowl cavity strictly in case strap brushed inner voxel
  for (let y = byRim - 7; y <= byRim; y += 1) {
    for (let z = zBowl - 7; z <= zBowl + 7; z += 1) {
      for (let x = cx - 7; x <= cx + 7; x += 1) {
        if (Math.hypot(x - cx, (y - byRim) * 0.92, z - zBowl) < rIn - 0.35) {
          if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
            g.clear(x, y, z);
          }
        }
      }
    }
  }

  return {
    grid: g,
    gripVox: [cx, 20, zStem],
    secondaryVox: null,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const ARTISAN_GUILD_TOOL_BUILDERS = Object.freeze({
  tl_dwf_copperanvil_runic_tongs: copperanvilRunicTongs,
  tl_mir_mistfen_herbal_sickle: mistfenHerbalSickle,
  tl_for_emerald_lumber_felling_axe: emeraldLumberFellingAxe,
  tl_udk_deepwell_crystal_pickaxe: deepwellCrystalPickaxe,
  tl_ast_scholar_brass_dividers: scholarBrassDividers,
  tl_tvn_master_cook_copper_ladle: masterCookCopperLadle,
});
