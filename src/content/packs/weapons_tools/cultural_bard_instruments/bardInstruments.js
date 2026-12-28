/**
 * @file src/content/packs/weapons_tools/cultural_bard_instruments/bardInstruments.js
 * High-craft procedural micro-voxel builders for 6 regional cultural instruments:
 *   1. ins_des_oasis_carved_oud             (Desert Oasis pear-bodied rosewood & ivory oud)
 *   2. ins_alp_frostgate_curved_bugle       (Alpine Frostgate coiled silver & brass bugle)
 *   3. ins_elv_silverwoods_star_lyre        (Elven Silverwoods crescent star-gem lyre)
 *   4. ins_dwf_copperanvil_brass_hunt_horn  (Dwarven Copperanvil riveted brass hunt horn)
 *   5. ins_stp_nomad_frame_tambourine       (Steppe Nomad painted rawhide frame tambourine)
 *   6. ins_udk_myconid_chime_kalimba        (Underdark Myconid bioluminescent chime kalimba)
 *
 * Strictly zero Three.js imports, zero unsupported materials, zero floating voxels
 * (preC = postC = 1, dropped = 0), drawCalls <= 10, calibrated grip/secondary sockets.
 */

import {
  MAT,
  boxVox,
  clearBoxVox,
  createWeaponGrid,
  cylY,
  darken,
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
  pScale,
  pStone,
  pTimber,
  sculptHangingStrip,
  sculptTaperedTube,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

/**
 * Sculpts a strictly 6-connected closed circular ring centered at (cx, cy, cz)
 * with orthogonal unit basis vectors `u` and `v`.
 */
function ring6(g, cx, cy, cz, r, u, v, colorFn, matFn, thickness = 0.6, steps = 56) {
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
 * Sculpts a strictly 6-connected open conical flared horn bell along +X from `x0` to `x1`.
 * Unlike sphere-swept tubes, slicing per integer X plane guarantees a gaping open bell bore
 * with zero solid spherical cap plugging the horn mouth.
 */
function sculptConicalBell(
  g,
  x0,
  x1,
  cy,
  cz,
  rStart,
  rEnd,
  wallThick,
  flarePow,
  outerColorFn,
  outerMatFn,
  innerColorFn,
  innerMatFn,
  rimColorFn = null,
  rimMatFn = null
) {
  const span = Math.max(1, x1 - x0);
  for (let x = Math.round(x0); x <= Math.round(x1); x += 1) {
    const t = Math.max(0, Math.min(1, (x - x0) / span));
    const rOut = rStart + (rEnd - rStart) * Math.pow(t, flarePow);
    const rIn = Math.max(0.8, rOut - wallThick);
    const y0 = Math.floor(cy - rOut - 1);
    const y1 = Math.ceil(cy + rOut + 1);
    const z0 = Math.floor(cz - rOut - 1);
    const z1 = Math.ceil(cz + rOut + 1);
    const isLip = x >= Math.round(x1) - 1;
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        const dy = y - cy;
        const dz = z - cz;
        const d = Math.hypot(dy, dz);
        if (d < rIn) {
          if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
            g.clear(x, y, z);
          }
          continue;
        }
        if (d <= rOut + 0.35) {
          const ang = Math.atan2(dy, dz);
          if (isLip && rimColorFn) {
            setVox(g, x, y, z, rimColorFn(ang, x, y, z), typeof rimMatFn === 'function' ? rimMatFn(ang, x, y, z) : rimMatFn);
          } else if (d < rIn + 0.95 && innerColorFn) {
            setVox(g, x, y, z, innerColorFn(t, x, y, z), typeof innerMatFn === 'function' ? innerMatFn(t, x, y, z) : innerMatFn);
          } else {
            setVox(g, x, y, z, outerColorFn(t, x, y, z, ang), typeof outerMatFn === 'function' ? outerMatFn(t, x, y, z, ang) : outerMatFn);
          }
        }
      }
    }
  }
}

// ============================================================================
// 1. Desert Oasis Carved Rosewood & Ivory Oud (`ins_des_oasis_carved_oud`)
// ============================================================================
function oudHalfWidth(y) {
  if (y < 0 || y > 56) return 0;
  if (y <= 21) {
    // Full rounded desert pear lower bout peaking at hw = 17.2
    const u = (21 - y) / 21;
    return Math.max(4.5, 17.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.93)));
  }
  // Smooth tapered pear shoulder narrowing to neck heel (hw = 4.2 at y = 56)
  const t = (y - 21) / 35;
  return 4.2 + 13.0 * Math.pow(1 - t, 1.38);
}

function oudBowlDepth(y) {
  if (y < 0 || y > 56) return 0;
  const u = (y - 22) / 35;
  const base = Math.sqrt(Math.max(0, 1 - u * u * 0.84));
  return Math.max(3.5, 16.5 * base);
}

function oasisCarvedOud(vs) {
  const g = createWeaponGrid(48, 102, 40, vs);
  const cx = 24;
  const zFace = 29; // Spruce soundboard front plane
  const roseDark = pTimber(0x4b1e16, 0.11);
  const roseWarm = pTimber(0x7c3621, 0.12);
  const roseMid = pTimber(0x63281b, 0.11);
  const ebony = pTimber(0x211815, 0.08);
  const spruce = pTimber(0xd7b179, 0.09);
  const spruceShade = pEndgrain(0xb88b50, 0.08);
  const ivory = pBone(0xe9dec2, 0.06);
  const brass = pMetal(0xd4a442, 0.09);
  const silverStr = pMetal(0xdfe6ee, 0.07);
  const goldStr = pMetal(0xe8bf5a, 0.07);
  const turquoise = pGlaze(0x28908e, 0.09);
  const silkCrimson = pFabric(0x9e2920, 0.10);

  // Pear-shaped vaulted striped rosewood & ivory back shell (y = 0..56)
  // Using 7 broad smooth staves with flush ivory inlay stripes along outer curvature
  for (let y = 0; y <= 56; y += 1) {
    const hw = oudHalfWidth(y);
    const maxDepth = oudBowlDepth(y);
    const x0 = Math.floor(cx - hw);
    const x1 = Math.ceil(cx + hw);
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const absDx = Math.abs(dx);
      if (absDx > hw + 0.25) continue;
      const u = dx / Math.max(0.5, hw);
      const depth = Math.max(2, Math.round(maxDepth * Math.sqrt(Math.max(0, 1 - u * u * 0.92))));
      const zBack = zFace - 1 - depth;

      // 7 crisp broad alternating rosewood / cedar / walnut staves converging smoothly
      const staveCoord = (u + 1) * 3.5; // 7 staves total across [-1, 1]
      const staveIdx = Math.max(0, Math.min(6, Math.floor(staveCoord)));
      const nearSeam = Math.abs(staveCoord - Math.round(staveCoord)) < 0.095 && y >= 3 && y <= 53;
      const isOuterRim = absDx >= hw - 1.4 || y <= 1 || y >= 55;
      const staveColFn = staveIdx % 2 === 0 ? roseDark : roseWarm;

      // Smooth solid outer stave shell (2 voxels thick, zero jagged material teeth)
      for (let z = zBack; z <= Math.min(zFace - 1, zBack + 2); z += 1) {
        if (isOuterRim) {
          setVox(g, x, y, z, roseDark(x, y, z), MAT.TIMBER);
        } else if (z === zBack && nearSeam && absDx < hw - 1.8) {
          setVox(g, x, y, z, ivory(x, y, z), MAT.BONE);
        } else {
          setVox(g, x, y, z, staveColFn(x, y, z), MAT.TIMBER);
        }
      }

      // Close side walls cleanly up to soundboard plane with single continuous brass binding line
      if (absDx >= hw - 2.3 || y <= 2 || y >= 53) {
        for (let z = zBack + 2; z <= zFace - 1; z += 1) {
          const isBinding = z === zFace - 2 && absDx >= hw - 1.2 && y >= 3 && y <= 52;
          setVox(g, x, y, z, isBinding ? ivory(x, y, z) : roseDark(x, y, z), isBinding ? MAT.BONE : MAT.TIMBER);
        }
      }

      // Soundboard face at z = zFace - 1 .. zFace (spruce with inlaid marquetry border)
      for (let z = zFace - 1; z <= zFace; z += 1) {
        if (absDx >= hw - 1.05 || y === 0 || y === 1 || y === 55) {
          setVox(g, x, y, z, roseDark(x, y, z), MAT.TIMBER);
        } else if (absDx >= hw - 2.0 || y === 2) {
          setVox(g, x, y, z, turquoise(x, y, z), MAT.GLAZE);
        } else if (absDx >= hw - 2.7) {
          setVox(g, x, y, z, ivory(x, y, z), MAT.BONE);
        } else {
          const grainCol = Math.abs(dx) % 5 === 0 ? spruceShade(x, y, z) : spruce(x, y, z);
          setVox(g, x, y, z, grainCol, Math.abs(dx) % 5 === 0 ? MAT.ENDGRAIN : MAT.TIMBER);
        }
      }
    }
  }

  // Grounded carved ebony & ivory butt-cap plinth at y = 0..2 for stable upright rest
  boxVox(g, cx - 6, 0, zFace - 10, cx + 6, 2, zFace, ebony, MAT.TIMBER);
  boxVox(g, cx - 4, 0, zFace - 8, cx + 4, 1, zFace - 1, ivory, MAT.BONE);
  setVox(g, cx, 1, zFace, turquoise(cx, 1, zFace), MAT.GLAZE);

  // Dark acoustic interior backing behind rosettes so sound-holes look deep & cavernous
  for (let y = 24; y <= 49; y += 1) {
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      if (Math.hypot(x - cx, y - 33) <= 7.0 || Math.hypot(x - (cx - 7), y - 44) <= 3.5 || Math.hypot(x - (cx + 7), y - 44) <= 3.5) {
        setVox(g, x, y, zFace - 3, ebony(x, y, zFace - 3), MAT.TIMBER);
        setVox(g, x, y, zFace - 2, ebony(x, y, zFace - 2), MAT.TIMBER);
      }
    }
  }

  // Helper to carve circular sound-hole and inlay geometric oasis rosette lattice
  function carveRosette(rcx, rcy, rOuter, withStar) {
    for (let y = Math.floor(rcy - rOuter - 2); y <= Math.ceil(rcy + rOuter + 2); y += 1) {
      for (let x = Math.floor(rcx - rOuter - 2); x <= Math.ceil(rcx + rOuter + 2); x += 1) {
        const dx = x - rcx;
        const dy = y - rcy;
        const d = Math.hypot(dx, dy);
        if (d <= rOuter - 0.35) {
          g.clear(x, y, zFace);
          g.clear(x, y, zFace - 1);
          setVox(g, x, y, zFace - 2, ebony(x, y, zFace - 2), MAT.TIMBER);
        } else if (d <= rOuter + 0.55) {
          setVox(g, x, y, zFace, brass(x, y, zFace), MAT.BRASS);
        } else if (d <= rOuter + 1.35) {
          const ang = Math.atan2(dy, dx);
          const inlaid = Math.sin(ang * 8) > 0.1;
          setVox(g, x, y, zFace, inlaid ? ivory(x, y, zFace) : turquoise(x, y, zFace), inlaid ? MAT.BONE : MAT.GLAZE);
        }
      }
    }
    if (withStar) {
      // Strictly 6-connected 8-point Moorish geometric star lattice bridging rim to center
      const rInt = rOuter;
      lineVox(g, [rcx - rInt, rcy, zFace], [rcx + rInt, rcy, zFace], ivory, MAT.BONE);
      lineVox(g, [rcx, rcy - rInt, zFace], [rcx, rcy + rInt, zFace], ivory, MAT.BONE);
      const diag = Math.round(rInt * 0.72);
      lineVox(g, [rcx - diag, rcy - diag, zFace], [rcx + diag, rcy + diag, zFace], brass, MAT.BRASS);
      lineVox(g, [rcx - diag, rcy + diag, zFace], [rcx + diag, rcy - diag, zFace], brass, MAT.BRASS);
      const mid = Math.round(rInt * 0.58);
      lineVox(g, [rcx, rcy + mid, zFace], [rcx + mid, rcy, zFace], ivory, MAT.BONE);
      lineVox(g, [rcx + mid, rcy, zFace], [rcx, rcy - mid, zFace], ivory, MAT.BONE);
      lineVox(g, [rcx, rcy - mid, zFace], [rcx - mid, rcy, zFace], ivory, MAT.BONE);
      lineVox(g, [rcx - mid, rcy, zFace], [rcx, rcy + mid, zFace], ivory, MAT.BONE);
      setVox(g, rcx, rcy, zFace, turquoise(rcx, rcy, zFace), MAT.GLAZE);
    } else {
      lineVox(g, [rcx - rOuter, rcy, zFace], [rcx + rOuter, rcy, zFace], ivory, MAT.BONE);
      lineVox(g, [rcx, rcy - rOuter, zFace], [rcx, rcy + rOuter, zFace], ivory, MAT.BONE);
      setVox(g, rcx, rcy, zFace, brass(rcx, rcy, zFace), MAT.BRASS);
    }
  }

  // Primary inlaid central rosette (enlarged for crisp reveal between strings) + twin treble rose-holes
  carveRosette(cx, 32, 6.2, true);
  carveRosette(cx - 8, 44, 2.3, false);
  carveRosette(cx + 8, 44, 2.3, false);

  // Carved moustache tie-bridge with ivory saddle & turquoise wing inlays (y = 12..16)
  boxVox(g, cx - 8, 12, zFace + 1, cx + 8, 15, zFace + 1, roseDark, MAT.TIMBER);
  boxVox(g, cx - 6, 13, zFace + 2, cx + 6, 15, zFace + 2, roseWarm, MAT.TIMBER);
  boxVox(g, cx - 5, 15, zFace + 2, cx + 5, 15, zFace + 2, ivory, MAT.BONE);
  setVox(g, cx - 7, 13, zFace + 1, turquoise(cx - 7, 13, zFace + 1), MAT.GLAZE);
  setVox(g, cx + 7, 13, zFace + 1, turquoise(cx + 7, 13, zFace + 1), MAT.GLAZE);
  setVox(g, cx - 8, 14, zFace + 1, brass(cx - 8, 14, zFace + 1), MAT.BRASS);
  setVox(g, cx + 8, 14, zFace + 1, brass(cx + 8, 14, zFace + 1), MAT.BRASS);

  // Fretless ebony fingerboard overlapping upper soundboard down to y = 49
  for (let y = 49; y <= 78; y += 1) {
    const t = Math.max(0, (y - 54) / 24);
    const hw = Math.round(4.4 - t * 0.6);
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      setVox(g, x, y, zFace + 1, ebony(x, y, zFace + 1), MAT.TIMBER);
      setVox(g, x, y, zFace, ebony(x, y, zFace), MAT.TIMBER);
    }
    // Decorative ivory inlay markers on fretless board
    if (y === 56 || y === 64 || y === 72) {
      setVox(g, cx, y, zFace + 1, ivory(cx, y, zFace + 1), MAT.BONE);
    }
    if (y === 50) {
      setVox(g, cx, y, zFace + 1, turquoise(cx, y, zFace + 1), MAT.GLAZE);
      setVox(g, cx - 2, y + 1, zFace + 1, ivory(cx - 2, y + 1, zFace + 1), MAT.BONE);
      setVox(g, cx + 2, y + 1, zFace + 1, ivory(cx + 2, y + 1, zFace + 1), MAT.BONE);
    }
  }

  // Sculpted D-profile rosewood neck back with ivory centerpiece stripe (y = 52..78)
  for (let y = 52; y <= 78; y += 1) {
    const t = (y - 52) / 26;
    const hw = 4.3 - t * 0.6;
    const zBack = zFace - 5 + Math.round(t * 0.8);
    for (let z = zBack; z <= zFace - 1; z += 1) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        const dx = x - cx;
        if (Math.abs(dx) > hw) continue;
        const corner = z === zBack && Math.abs(dx) >= hw - 0.8;
        if (corner) continue;
        const isStripe = z === zBack && Math.abs(dx) <= 0.5;
        setVox(
          g,
          x,
          y,
          z,
          isStripe ? ivory(x, y, z) : (y % 2 === 0 ? roseWarm(x, y, z) : roseDark(x, y, z)),
          isStripe ? MAT.BONE : MAT.TIMBER
        );
      }
    }
  }

  // Raised ivory nut & brass string-spacer collar at y = 78
  boxVox(g, cx - 4, 78, zFace, cx + 4, 79, zFace + 2, ivory, MAT.BONE);
  boxVox(g, cx - 4, 77, zFace - 4, cx + 4, 78, zFace, brass, MAT.BRASS);

  // Signature sharply bent-back hollow oud pegbox (y = 78..96 curving sharply -Z)
  const pegSteps = 18;
  for (let i = 0; i <= pegSteps; i += 1) {
    const t = i / pegSteps;
    const py = Math.round(78 + t * 18);
    const pz = Math.round((zFace - 2) - t * 15.5);
    // Solid outer twin cheeks forming authentic open peg slot
    boxVox(g, cx - 4, py, pz - 2, cx - 3, py + 1, pz + 2, roseDark, MAT.TIMBER);
    boxVox(g, cx + 3, py, pz - 2, cx + 4, py + 1, pz + 2, roseDark, MAT.TIMBER);
    // Floor wall uniting both cheeks cleanly
    boxVox(g, cx - 3, py, pz - 2, cx + 3, py + 1, pz - 1, roseWarm, MAT.TIMBER);
    // Ivory inlay strip down outer rear face
    setVox(g, cx, py, pz - 2, ivory(cx, py, pz - 2), MAT.BONE);
    // Solid cross-bridge caps at top & bottom of pegbox
    if (i <= 1 || i >= pegSteps - 1) {
      boxVox(g, cx - 3, py, pz - 2, cx + 3, py + 1, pz + 2, roseDark, MAT.TIMBER);
    }
  }
  // Carved ivory & brass teardrop finial at top tip of bent pegbox
  ellipsoidVox(g, cx, 98, 10, 2.5, 2.2, 2.2, brass, MAT.BRASS);
  setVox(g, cx, 100, 10, ivory(cx, 100, 10), MAT.BONE);

  // 10 lateral ivory-tipped rosewood tuning pegs (5 left, 5 right)
  for (let p = 0; p < 5; p += 1) {
    const t = 0.14 + p * 0.17;
    const py = Math.round(78 + t * 18);
    const pz = Math.round((zFace - 2) - t * 15.5);
    // Crossbar axle bridging pegs through open slot so pegs hold string tension
    lineVox(g, [cx - 3, py, pz], [cx + 3, py, pz], brass, MAT.BRASS);
    // Left peg shaft + rounded ivory knob
    lineVox(g, [cx - 4, py, pz], [cx - 7, py, pz], ebony, MAT.TIMBER);
    boxVox(g, cx - 9, py - 1, pz, cx - 8, py + 1, pz, ivory, MAT.BONE);
    // Right peg shaft + rounded ivory knob
    lineVox(g, [cx + 4, py, pz], [cx + 7, py, pz], ebony, MAT.TIMBER);
    boxVox(g, cx + 8, py - 1, pz, cx + 9, py + 1, pz, ivory, MAT.BONE);
  }

  // Crimson & gold silk bardic tassel hanging from lowest left peg cheek (solidly attached)
  boxVox(g, cx - 6, 80, zFace - 6, cx - 5, 81, zFace - 5, brass, MAT.BRASS);
  sculptHangingStrip(
    g,
    cx - 6,
    79,
    zFace - 5,
    12,
    (i, len) => (i === len - 1 ? 0xdba942 : i % 3 === 0 ? 0xc4482a : silkCrimson(cx - 6, 79 - i, zFace - 5)),
    (i, len) => (i === len - 1 ? MAT.BRASS : MAT.SILK)
  );
  setVox(g, cx - 7, 69, zFace - 5, 0x9e2920, MAT.SILK);
  setVox(g, cx - 5, 69, zFace - 5, 0x9e2920, MAT.SILK);
  setVox(g, cx - 6, 68, zFace - 4, 0xc4482a, MAT.SILK);

  // 4 well-spaced gleaming brass & copper strings so the intricate star rosette shines between them
  const stringXs = [-3, -1, 1, 3];
  for (let i = 0; i < stringXs.length; i += 1) {
    const sx = cx + stringXs[i];
    const isOuter = i === 0 || i === 3;
    const strCol = isOuter ? goldStr : silverStr;
    const strMat = isOuter ? MAT.BRASS : MAT.METAL;
    // Bridge anchor (y=15, zFace+2) -> over soundboard & rosettes -> nut (y=78, zFace+2) -> bent pegbox
    lineVox(g, [sx, 15, zFace + 2], [sx, 78, zFace + 2], strCol, strMat);
    const pegT = 0.14 + (i + 0.5) * 0.17;
    const pegY = Math.round(78 + pegT * 18);
    const pegZ = Math.round((zFace - 2) - pegT * 15.5);
    lineVox(g, [sx, 78, zFace + 2], [sx, pegY, pegZ], strCol, strMat);
  }

  return {
    grid: g,
    gripVox: [cx, 66, zFace - 2],
    secondaryVox: [cx + 8, 22, zFace],
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. Alpine Frostgate Coiled Silver & Brass Bugle (`ins_alp_frostgate_curved_bugle`)
// ============================================================================
function frostgateCurvedBugle(vs) {
  const g = createWeaponGrid(66, 36, 26, vs);
  const cz = 13;
  const brass = pMetal(0xb88f44, 0.10);
  const brassTarn = pMetal(0x8a672e, 0.12);
  const silver = pMetal(0xcbd6e2, 0.08);
  const silverBright = pMetal(0xe4edf5, 0.07);
  const darkThroat = pMetal(0x31363e, 0.10);
  const leather = pLeather(0x523421, 0.10);
  const leatherStitch = pLeather(0x7c5438, 0.09);
  const enamelBlue = pGlaze(0x3d89c4, 0.08);
  const frostIce = pGlaze(0x9be2ff, 0.08);
  const cordBlue = pFabric(0x285a94, 0.09);
  const cordTrim = pFabric(0xc8d8ea, 0.08);

  // Coiled alpine tubing centerline: mouthpiece (left-top) -> front bow -> lower slide -> rear bow -> flared bell (right-mid)
  const mainTube = [
    { x: 9, y: 27, z: cz, r: 1.55 },
    { x: 24, y: 27, z: cz, r: 1.75 },
    { x: 39, y: 27, z: cz, r: 1.95 },
    { x: 45, y: 24, z: cz, r: 2.05 },
    { x: 47, y: 17, z: cz, r: 2.15 },
    { x: 44, y: 9, z: cz, r: 2.25 },
    { x: 38, y: 6, z: cz, r: 2.35 },
    { x: 20, y: 6, z: cz, r: 2.45 },
    { x: 13, y: 9, z: cz, r: 2.55 },
    { x: 11, y: 14, z: cz, r: 2.65 },
    { x: 17, y: 17, z: cz, r: 2.85 },
    { x: 36, y: 17, z: cz, r: 3.15 },
  ];

  sculptTaperedTube(
    g,
    mainTube,
    (gt, x, y, z) => {
      // Alternating tarnished-brass tubing with frost-silver ferrule rings at bends
      const isBand =
        (gt > 0.08 && gt < 0.12) ||
        (gt > 0.28 && gt < 0.32) ||
        (gt > 0.56 && gt < 0.60) ||
        (gt > 0.78 && gt < 0.82);
      if (isBand) return silver(x, y, z);
      return y < 12 ? brassTarn(x, y, z) : brass(x, y, z);
    },
    (gt) => {
      const isBand =
        (gt > 0.08 && gt < 0.12) ||
        (gt > 0.28 && gt < 0.32) ||
        (gt > 0.56 && gt < 0.60) ||
        (gt > 0.78 && gt < 0.82);
      return isBand ? MAT.STEEL : MAT.BRASS;
    }
  );

  // Open exponential-flare hollow frost-silver-garlanded bell (x = 34..58, y = 17, z = cz)
  sculptConicalBell(
    g,
    34,
    58,
    17,
    cz,
    3.15,
    8.95,
    1.45,
    1.85,
    (t, x, y, z) => {
      if (t > 0.85) return silverBright(x, y, z);
      if (t > 0.45 && t < 0.56) return enamelBlue(x, y, z);
      return brass(x, y, z);
    },
    (t) => {
      if (t > 0.85) return MAT.STEEL;
      if (t > 0.45 && t < 0.56) return MAT.GLAZE;
      return MAT.BRASS;
    },
    (t, x, y, z) => (t < 0.42 ? darkThroat(x, y, z) : silver(x, y, z)),
    (t) => (t < 0.42 ? MAT.IRON : MAT.STEEL),
    (_ang, x, y, z) => silverBright(x, y, z),
    MAT.STEEL
  );
  // Subtle rolled lip accent directly on open bell mouth rim (x = 58)
  ring6(g, 58, 17, cz, 8.6, [0, 1, 0], [0, 0, 1], (_a, x, y, z) => silverBright(x, y, z), MAT.STEEL, 0.72, 48);

  // Turned frost-silver flared cup mouthpiece (left end x = 3..10, y = 27)
  for (let x = 3; x <= 10; x += 1) {
    const t = (x - 3) / 7;
    const r = x === 3 ? 2.7 : x <= 5 ? 2.3 : 1.15 + t * 0.6;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d <= r && !(x <= 4 && d <= 1.25)) {
          setVox(g, x, 27 + dy, cz + dz, silverBright(x, 27 + dy, cz + dz), MAT.STEEL);
        }
      }
    }
  }
  setVox(g, 5, 27, cz, darkThroat(5, 27, cz), MAT.IRON);

  // Structural brass braces uniting leadpipe, bell neck, and lower slide
  for (const bx of [22, 34]) {
    boxVox(g, bx, 8, cz - 1, bx + 1, 25, cz + 1, brassTarn, MAT.BRASS);
    // Silver clamp rings wrapping upper & lower tubes
    boxVox(g, bx - 1, 25, cz - 2, bx + 2, 29, cz + 2, silver, MAT.STEEL);
    boxVox(g, bx - 1, 4, cz - 2, bx + 2, 8, cz + 2, silver, MAT.STEEL);
  }

  // Oiled stitched leather grip-wrap along upper leadpipe (x = 23..33, y = 27)
  for (let x = 23; x <= 33; x += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d >= 1.5 && d <= 2.65) {
          const seam = (dy === -2 && x % 2 === 0) || Math.sin(x * 1.4 + Math.atan2(dz, dy)) > 0.72;
          setVox(
            g,
            x,
            27 + dy,
            cz + dz,
            seam ? leatherStitch(x, 27 + dy, cz + dz) : leather(x, 27 + dy, cz + dz),
            MAT.LEATHER
          );
        }
      }
    }
  }

  // Frostgate embossed silver mountain-peak & snowflake crest mounted strictly on outer bell wall
  for (const side of [-1, 1]) {
    const zIn = cz + side * 6;
    const zOut = cz + side * 7;
    const zFace = cz + side * 8;
    // Anchor strictly on outer bell flare (rIn <= 5.84 at x <= 54) so hollow bore stays 100% clean
    boxVox(g, 51, 15, Math.min(zIn, zOut), 54, 19, Math.max(zIn, zOut), silver, MAT.STEEL);
    boxVox(g, 51, 16, zFace, 53, 18, zFace, enamelBlue, MAT.GLAZE);
    setVox(g, 52, 18, zFace, frostIce(52, 18, zFace), MAT.ICE);
    setVox(g, 53, 17, zFace, silverBright(53, 17, zFace), MAT.STEEL);
    setVox(g, 51, 16, zFace, silverBright(51, 16, zFace), MAT.STEEL);
  }
  // Tiny glacier-ice crest jewel crowning the top bell flare rim
  boxVox(g, 55, 24, cz - 1, 57, 25, cz + 1, silver, MAT.STEEL);
  setVox(g, 56, 26, cz, frostIce(56, 26, cz), MAT.ICE);
  setVox(g, 56, 27, cz, frostIce(56, 27, cz), MAT.ICE);

  // Braided cobalt-blue & silver alpine cord slung cleanly under lower coil + bold tassels
  const cordPts = [
    { x: 16, y: 6, z: cz + 1, r: 0.75 },
    { x: 20, y: 2, z: cz + 2, r: 0.8 },
    { x: 29, y: 1, z: cz + 2, r: 0.8 },
    { x: 38, y: 2, z: cz + 2, r: 0.8 },
    { x: 42, y: 6, z: cz + 1, r: 0.75 },
  ];
  sculptTaperedTube(
    g,
    cordPts,
    (gt) => (Math.floor(gt * 14) % 2 === 0 ? cordBlue(25, 3, cz + 2) : cordTrim(25, 3, cz + 2)),
    MAT.SILK
  );
  // Low sleek curved brass bumper saddle grounding lower coil cleanly at y = 0..2
  boxVox(g, 20, 0, cz - 2, 38, 1, cz + 2, brassTarn, MAT.BRASS);
  boxVox(g, 22, 1, cz - 1, 36, 4, cz + 1, brassTarn, MAT.BRASS);
  boxVox(g, 21, 0, cz - 2, 23, 1, cz + 2, silver, MAT.STEEL);
  boxVox(g, 35, 0, cz - 2, 37, 1, cz + 2, silver, MAT.STEEL);
  // Twin hanging alpine blue silk tassel bobs flanking center saddle
  boxVox(g, 28, 0, cz + 2, 30, 1, cz + 3, cordBlue, MAT.SILK);
  setVox(g, 29, 2, cz + 2, brass(29, 2, cz + 2), MAT.BRASS);

  return {
    grid: g,
    gripVox: [28, 27, cz],
    secondaryVox: null,
    tipVox: null,
    axis: [1, 0, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. Elven Silverwoods Crescent Star-Gem Lyre (`ins_elv_silverwoods_star_lyre`)
// ============================================================================
function silverwoodsStarLyre(vs) {
  const g = createWeaponGrid(62, 84, 24, vs);
  const cx = 31;
  const cz = 12;
  const birch = pTimber(0xd8cbb2, 0.08);
  const birchWarm = pTimber(0xbeaa89, 0.09);
  const birchRim = pEndgrain(0x8d724e, 0.08);
  const walnut = pTimber(0x4b3424, 0.10);
  const silver = pMetal(0xcbd6e3, 0.07);
  const silverBright = pMetal(0xe6eef6, 0.06);
  const gilt = pMetal(0xe2b852, 0.08);
  const giltDeep = pMetal(0xb58632, 0.09);
  const starCrystal = pGlaze(0x9ce8ff, 0.07);
  const starCore = 0xdff8ff;
  const starBright = 0xffffff;
  const silkEmerald = pFabric(0x2d785a, 0.09);

  // Flat-bottomed sculpted pale-birch crescent soundbox base (y = 0..24)
  for (let y = 0; y <= 24; y += 1) {
    const t = y / 24;
    // Graceful broad teardrop-crescent profile peaking at y = 14 (hw = 19.5)
    const hw = y <= 14
      ? 10.5 + 9.0 * Math.sqrt(Math.max(0, y / 14))
      : 19.5 - Math.pow((y - 14) / 10, 1.35) * 4.2;
    const hz = 3.2 + Math.sin(t * Math.PI) * 2.2;
    const x0 = Math.floor(cx - hw);
    const x1 = Math.ceil(cx + hw);
    const z0 = Math.floor(cz - hz);
    const z1 = Math.ceil(cz + hz);
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const u = dx / Math.max(1, hw);
      const localHz = Math.max(2.0, hz * Math.sqrt(Math.max(0.2, 1 - u * u * 0.55)));
      const lz0 = Math.floor(cz - localHz);
      const lz1 = Math.ceil(cz + localHz);
      for (let z = lz0; z <= lz1; z += 1) {
        if (z < z0 || z > z1) continue;
        // Hollow middle core interior behind soundboard except rim/base/top bridge
        const isEdge = Math.abs(dx) >= hw - 2.0 || y <= 2 || y >= 21;
        const isFace = z === lz0 || z === lz1;
        if (!isEdge && !isFace) {
          // Dark hollowed acoustic cavity interior
          setVox(g, x, y, z, walnut(x, y, z), MAT.TIMBER);
          continue;
        }
        if (y <= 1) {
          setVox(g, x, y, z, giltDeep(x, y, z), MAT.BRASS);
        } else if (Math.abs(dx) >= hw - 1.3) {
          setVox(g, x, y, z, birchRim(x, y, z), MAT.ENDGRAIN);
        } else if (Math.abs(dx) >= hw - 2.2 || y === 2 || y === 22) {
          setVox(g, x, y, z, gilt(x, y, z), MAT.BRASS);
        } else {
          // Warm vertical pale-birch grain with gentle flank shading (eliminating blotchy horizontal blocks)
          const grain = (Math.abs(dx) % 4 === 0) || Math.abs(dx) > hw - 5;
          setVox(g, x, y, z, grain ? birchWarm(x, y, z) : birch(x, y, z), MAT.TIMBER);
        }
      }
    }
  }

  // Carved recessed starburst sound-hole piercing all the way through front soundboard (cz+5..cz+7)
  for (let y = 6; y <= 16; y += 1) {
    for (let x = cx - 5; x <= cx + 5; x += 1) {
      const d = Math.hypot(x - cx, y - 11);
      if (d <= 3.3) {
        for (let z = cz + 4; z <= cz + 8; z += 1) g.clear(x, y, z);
        setVox(g, x, y, cz + 3, walnut(x, y, cz + 3), MAT.TIMBER);
      } else if (d <= 4.4) {
        setVox(g, x, y, cz + 6, gilt(x, y, cz + 6), MAT.BRASS);
        setVox(g, x, y, cz + 5, gilt(x, y, cz + 5), MAT.BRASS);
        setVox(g, x, y, cz - 6, silver(x, y, cz - 6), MAT.STEEL);
        setVox(g, x, y, cz - 5, silver(x, y, cz - 5), MAT.STEEL);
      }
    }
  }
  // 4-point gilded filigree star & glowing silver starlet recessed on real front face (cz+6)
  lineVox(g, [cx - 3, 11, cz + 6], [cx + 3, 11, cz + 6], gilt, MAT.BRASS);
  lineVox(g, [cx, 8, cz + 6], [cx, 14, cz + 6], gilt, MAT.BRASS);
  setVox(g, cx, 11, cz + 6, starCore, MAT.EMISSIVE);
  // Subtle flanking crescent gilt-leaf inlays on soundbox cheeks
  for (const s of [-1, 1]) {
    lineVox(g, [cx + s * 8, 8, cz + 6], [cx + s * 11, 11, cz + 6], gilt, MAT.BRASS);
    lineVox(g, [cx + s * 11, 11, cz + 6], [cx + s * 8, 14, cz + 6], gilt, MAT.BRASS);
    lineVox(g, [cx + s * 8, 8, cz - 6], [cx + s * 11, 11, cz - 6], silver, MAT.STEEL);
    lineVox(g, [cx + s * 11, 11, cz - 6], [cx + s * 8, 14, cz - 6], silver, MAT.STEEL);
  }

  // Gilded horizontal tailpiece bridge bar spanning across upper soundbox (y = 17..19)
  boxVox(g, cx - 12, 17, cz + 2, cx + 12, 19, cz + 6, giltDeep, MAT.BRASS);
  boxVox(g, cx - 11, 18, cz + 6, cx + 11, 18, cz + 6, silverBright, MAT.STEEL);

  // Twin graceful S-curved crescent pale-birch arms inlaid with helical gilt vines
  for (const side of [-1, 1]) {
    const armPts = [
      { x: cx + side * 14, y: 20, z: cz, r: 2.9 },
      { x: cx + side * 19.5, y: 28, z: cz, r: 2.6 },
      { x: cx + side * 23.5, y: 39, z: cz, r: 2.4 },
      { x: cx + side * 23.0, y: 50, z: cz, r: 2.2 },
      { x: cx + side * 19.5, y: 60, z: cz, r: 2.0 },
      { x: cx + side * 16.0, y: 67, z: cz, r: 1.85 },
      { x: cx + side * 19.5, y: 72, z: cz, r: 1.35 },
      { x: cx + side * 22.5, y: 74, z: cz, r: 0.9 },
    ];
    sculptTaperedTube(
      g,
      armPts,
      (gt, x, y, z) => {
        if (gt > 0.8) return silverBright(x, y, z);
        const vine = Math.sin(y * 0.6 + z * 0.8) > 0.45;
        return vine ? gilt(x, y, z) : (gt < 0.25 ? birchWarm(x, y, z) : birch(x, y, z));
      },
      (gt, x, y, z) => {
        if (gt > 0.8) return MAT.STEEL;
        const vine = Math.sin(y * 0.6 + z * 0.8) > 0.45;
        return vine ? MAT.BRASS : MAT.TIMBER;
      }
    );
    // Silver leaf finial curl tucked at outer horn crest
    setVox(g, cx + side * 23, 73, cz, silverBright(cx + side * 23, 73, cz), MAT.STEEL);
    // Emerald silk ribbon streamers tied cleanly around outer upper arm horns
    const rx = cx + side * 20;
    boxVox(g, rx, 62, cz - 1, rx + side * 2, 63, cz + 1, gilt, MAT.BRASS);
    sculptHangingStrip(g, rx + side * 2, 61, cz, 10, (i) => (i === 9 ? silverBright(rx, 52, cz) : silkEmerald(rx, 61 - i, cz)), (i) => (i === 9 ? MAT.STEEL : MAT.SILK));
    setVox(g, rx + side * 2, 54, cz + 1, silkEmerald(rx, 54, cz + 1), MAT.SILK);
    setVox(g, rx + side * 2, 54, cz - 1, silkEmerald(rx, 54, cz - 1), MAT.SILK);
  }

  // Sweeping arched silver & pale-birch crossbar yoke (x = cx - 17 .. cx + 17)
  for (let dx = -17; dx <= 17; dx += 1) {
    const t = Math.abs(dx) / 17;
    // Gentle dip in center rising slightly toward outer horns and star bezel saddle
    const yy = Math.round(64 + Math.pow(t, 1.8) * 3.5);
    const xx = cx + dx;
    boxVox(g, xx, yy - 1, cz - 2, xx, yy + 1, cz + 2, birch, MAT.TIMBER);
    boxVox(g, xx, yy + 1, cz - 1, xx, yy + 2, cz + 1, silver, MAT.STEEL);
    if (Math.abs(dx) % 3 === 0) {
      setVox(g, xx, yy - 1, cz + 2, gilt(xx, yy - 1, cz + 2), MAT.BRASS);
    }
  }

  // Central silver filigree crescent cradle holding the tiny glowing silver star-gem (y = 66..80)
  // Solidly rooted on the crossbar center
  boxVox(g, cx - 4, 65, cz - 2, cx + 4, 68, cz + 2, silver, MAT.STEEL);
  lineVox(g, [cx - 4, 68, cz], [cx - 5, 73, cz], silverBright, MAT.STEEL);
  lineVox(g, [cx + 4, 68, cz], [cx + 5, 73, cz], silverBright, MAT.STEEL);
  lineVox(g, [cx, 67, cz], [cx, 70, cz], gilt, MAT.BRASS);

  // Faceted glowing silver star-gem (2x2+ core with crystal ray points for crisp LOD0 & LOD1 survival)
  boxVox(g, cx - 1, 71, cz - 1, cx + 1, 73, cz + 1, starCore, MAT.EMISSIVE);
  setVox(g, cx, 72, cz + 2, starBright, MAT.EMISSIVE);
  setVox(g, cx, 72, cz - 2, starBright, MAT.EMISSIVE);
  // Translucent quartz star tips along 4 cardinal rays
  setVox(g, cx, 74, cz, starCrystal(cx, 74, cz), MAT.QUARTZ);
  setVox(g, cx, 75, cz, starBright, MAT.EMISSIVE);
  setVox(g, cx, 70, cz, starCrystal(cx, 70, cz), MAT.QUARTZ);
  setVox(g, cx - 2, 72, cz, starCrystal(cx - 2, 72, cz), MAT.QUARTZ);
  setVox(g, cx - 3, 72, cz, starCore, MAT.EMISSIVE);
  setVox(g, cx + 2, 72, cz, starCrystal(cx + 2, 72, cz), MAT.QUARTZ);
  setVox(g, cx + 3, 72, cz, starCore, MAT.EMISSIVE);
  // Delicate top finial spire bridging side prongs over the star-gem
  lineVox(g, [cx - 5, 73, cz], [cx - 2, 77, cz], silverBright, MAT.STEEL);
  lineVox(g, [cx + 5, 73, cz], [cx + 2, 77, cz], silverBright, MAT.STEEL);
  lineVox(g, [cx - 2, 77, cz], [cx + 2, 77, cz], silverBright, MAT.STEEL);
  lineVox(g, [cx, 75, cz], [cx, 79, cz], silverBright, MAT.STEEL);
  setVox(g, cx, 80, cz, starBright, MAT.EMISSIVE);

  // 7 crisp taut gilded-wire & silver-wire lyre strings (2-vox open air gaps between every string)
  const strXs = [-9, -6, -3, 0, 3, 6, 9];
  for (let i = 0; i < strXs.length; i += 1) {
    const sx = cx + strXs[i];
    const t = Math.abs(strXs[i]) / 17;
    const topY = Math.round(64 + Math.pow(t, 1.8) * 3.5);
    const isGold = i % 2 === 0;
    // Turned silver/gold tuning peg protruding on top-front of crossbar
    boxVox(g, sx, topY + 2, cz, sx, topY + 4, cz + 1, isGold ? gilt : silverBright, isGold ? MAT.BRASS : MAT.STEEL);
    // Taut string cleanly connecting crossbar down to gilded soundbox bridge pin
    lineVox(g, [sx, 18, cz + 1], [sx, topY, cz + 1], isGold ? gilt : silverBright, isGold ? MAT.BRASS : MAT.METAL);
    setVox(g, sx, 19, cz + 2, isGold ? gilt(sx, 19, cz + 2) : silverBright(sx, 19, cz + 2), isGold ? MAT.BRASS : MAT.STEEL);
    setVox(g, sx, 19, cz + 3, gilt(sx, 19, cz + 3), MAT.BRASS);
  }

  return {
    grid: g,
    gripVox: [cx - 23, 38, cz],
    secondaryVox: [cx + 12, 18, cz],
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 4. Dwarven Copperanvil Riveted Brass Hunt Horn (`ins_dwf_copperanvil_brass_hunt_horn`)
// ============================================================================
function copperanvilBrassHuntHorn(vs) {
  const g = createWeaponGrid(58, 52, 28, vs);
  const cz = 14;
  const bronze = pMetal(0xa86c32, 0.11);
  const bronzeBright = pMetal(0xcf8c40, 0.09);
  const bronzeDark = pMetal(0x6e431f, 0.12);
  const iron = pMetal(0x3a3e46, 0.11);
  const steel = pMetal(0x9aa4b2, 0.08);
  const leather = pLeather(0x5c2c22, 0.10);
  const leatherStitch = pLeather(0x8a4832, 0.09);
  const cordGold = pFabric(0xb07c2e, 0.09);

  // Heavy circular-coiled dwarf war-horn loop centered around (24, 21, cz)
  const coilPts = [
    { x: 11, y: 31, z: cz, r: 2.15 },
    { x: 14, y: 26, z: cz, r: 2.45 },
    { x: 11, y: 19, z: cz, r: 2.75 },
    { x: 15, y: 10, z: cz, r: 3.05 },
    { x: 24, y: 7, z: cz, r: 3.25 },
    { x: 33, y: 10, z: cz, r: 3.45 },
    { x: 38, y: 19, z: cz, r: 3.65 },
    { x: 36, y: 29, z: cz, r: 3.95 },
    { x: 29, y: 34, z: cz, r: 4.2 },
    { x: 35, y: 36, z: cz, r: 4.6 },
  ];

  sculptTaperedTube(
    g,
    coilPts,
    (gt, x, y, z) => {
      // Heavy riveted forged-iron seam bands at ~8 stations around the coil
      const segPos = (gt * 8) % 1;
      if (segPos > 0.85 || segPos < 0.08) return iron(x, y, z);
      return y < 14 ? bronzeDark(x, y, z) : bronze(x, y, z);
    },
    (gt) => {
      const segPos = (gt * 8) % 1;
      return segPos > 0.85 || segPos < 0.08 ? MAT.IRON : MAT.BRASS;
    }
  );

  // Open conical burnished-bronze war-bell with crisp iron lip & mid-bell collar (x = 33..53, y = 36)
  sculptConicalBell(
    g,
    33,
    53,
    36,
    cz,
    4.35,
    9.85,
    1.75,
    1.75,
    (t, x, y, z, ang) => {
      if (t >= 0.44 && t <= 0.52) {
        return Math.abs(Math.sin(ang * 4)) > 0.9 ? bronzeBright(x, y, z) : iron(x, y, z);
      }
      if (t > 0.88) return iron(x, y, z);
      return bronze(x, y, z);
    },
    (t, _x, _y, _z, ang) => {
      if (t >= 0.44 && t <= 0.52) {
        return Math.abs(Math.sin(ang * 4)) > 0.9 ? MAT.BRASS : MAT.IRON;
      }
      if (t > 0.88) return MAT.IRON;
      return MAT.BRASS;
    },
    (t, x, y, z) => (t < 0.42 ? iron(x, y, z) : bronzeDark(x, y, z)),
    (t) => (t < 0.42 ? MAT.IRON : MAT.BRASS),
    (ang, x, y, z) => (Math.abs(Math.sin(ang * 4)) > 0.92 ? bronzeBright(x, y, z) : iron(x, y, z)),
    (ang) => (Math.abs(Math.sin(ang * 4)) > 0.92 ? MAT.BRASS : MAT.IRON)
  );
  // Subtle rolled forged-iron rim ring studded with brass rivets right on open mouth x = 53
  ring6(g, 53, 36, cz, 9.4, [0, 1, 0], [0, 0, 1], (a, x, y, z) => {
    const rivet = Math.abs(Math.sin(a * 4)) > 0.92;
    return rivet ? bronzeBright(x, y, z) : iron(x, y, z);
  }, (a) => (Math.abs(Math.sin(a * 4)) > 0.92 ? MAT.BRASS : MAT.IRON), 0.78, 48);

  // Geared mouthpiece flange collar (8 machined cog teeth!) + heavy steel cup mouthpiece at (6..12, 31..35)
  const mx = 10;
  const my = 32;
  // Geared flange disc perpendicular to upper-left throat
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const tx = Math.round(mx + Math.cos(ang) * 4.2);
    const ty = Math.round(my + Math.sin(ang) * 4.2);
    lineVox(g, [mx, my, cz], [tx, ty, cz], a % 2 === 0 ? bronzeBright : iron, a % 2 === 0 ? MAT.BRASS : MAT.IRON);
    boxVox(g, tx, ty, cz - 1, tx, ty, cz + 1, steel, MAT.STEEL);
  }
  discVox(g, mx, my, cz, 2.8, 2.8, iron, MAT.IRON);
  for (let y = my - 2; y <= my + 2; y += 1) {
    boxVox(g, mx - 1, y, cz - 2, mx + 1, y, cz + 2, iron, MAT.IRON);
  }
  // Turned flared mouthpiece projecting upper-left
  sculptTaperedTube(
    g,
    [
      { x: 10, y: 32, z: cz, r: 1.9 },
      { x: 6, y: 36, z: cz, r: 1.35 },
      { x: 4, y: 38, z: cz, r: 2.35 },
    ],
    (gt, x, y, z) => (gt > 0.65 ? steel(x, y, z) : bronzeBright(x, y, z)),
    (gt) => (gt > 0.65 ? MAT.STEEL : MAT.BRASS)
  );
  setVox(g, 3, 39, cz, iron(3, 39, cz), MAT.IRON);

  // Embossed Dwarven Anvil Medallion Hub suspended cleanly inside coil center via 4 iron cross-spokes
  const hcx = 24;
  const hcy = 21;
  lineVox(g, [11, hcy, cz], [37, hcy, cz], iron, MAT.IRON);
  lineVox(g, [hcx, 8, cz], [hcx, 33, cz], iron, MAT.IRON);
  // Thick iron spokes with rivet collars
  boxVox(g, 12, hcy - 1, cz - 1, 36, hcy + 1, cz + 1, iron, MAT.IRON);
  boxVox(g, hcx - 1, 9, cz - 1, hcx + 1, 32, cz + 1, iron, MAT.IRON);

  // Circular riveted brass medallion plate (radius 7.2)
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 7.2) {
        const isRim = d >= 5.9;
        const isRivet = isRim && Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) > 0.94;
        boxVox(
          g,
          hcx + dx,
          hcy + dy,
          cz - 2,
          hcx + dx,
          hcy + dy,
          cz + 2,
          isRivet ? steel : isRim ? iron : bronzeBright,
          isRivet ? MAT.STEEL : isRim ? MAT.IRON : MAT.BRASS
        );
      }
    }
  }
  // Raised dark forged-iron ANVIL relief emblem on BOTH front (+Z) and rear (-Z) faces
  for (const side of [-1, 1]) {
    const fz = cz + side * 3;
    // Heavy flat anvil base feet
    boxVox(g, hcx - 3, hcy - 4, fz, hcx + 3, hcy - 3, fz, iron, MAT.IRON);
    // Tapered anvil waist
    boxVox(g, hcx - 1, hcy - 2, fz, hcx + 1, hcy, fz, iron, MAT.IRON);
    // Broad anvil face + projecting horn left & heel right
    boxVox(g, hcx - 3, hcy + 1, fz, hcx + 3, hcy + 2, fz, iron, MAT.IRON);
    setVox(g, hcx - 4, hcy + 2, fz, steel(hcx - 4, hcy + 2, fz), MAT.STEEL);
    setVox(g, hcx + 4, hcy + 1, fz, steel(hcx + 4, hcy + 1, fz), MAT.STEEL);
  }

  // Oxblood stitched leather grip-wrap along lower outer coil (x = 18..30, y = 7)
  for (let x = 18; x <= 30; x += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d >= 2.8 && d <= 4.1) {
          const stitch = (dy === -3 && x % 2 === 0) || Math.sin(x * 1.1 + Math.atan2(dz, dy)) > 0.7;
          setVox(g, x, 7 + dy, cz + dz, stitch ? leatherStitch(x, 7 + dy, cz + dz) : leather(x, 7 + dy, cz + dz), MAT.LEATHER);
        }
      }
    }
  }

  // Heavy riveted forged-iron flat stand plate at y = 0..3 so horn rests firmly grounded
  boxVox(g, 19, 0, cz - 3, 29, 3, cz + 3, iron, MAT.IRON);
  boxVox(g, 20, 0, cz - 2, 28, 1, cz + 2, bronzeDark, MAT.BRASS);
  // Corner rivets
  setVox(g, 19, 1, cz + 3, bronzeBright(19, 1, cz + 3), MAT.BRASS);
  setVox(g, 29, 1, cz + 3, bronzeBright(29, 1, cz + 3), MAT.BRASS);
  setVox(g, 19, 1, cz - 3, bronzeBright(19, 1, cz - 3), MAT.BRASS);
  setVox(g, 29, 1, cz - 3, bronzeBright(29, 1, cz - 3), MAT.BRASS);

  // Braided rust-gold dwarven carrying lanyard ring + short tassel on left outer coil
  boxVox(g, 7, 17, cz - 1, 9, 19, cz + 1, iron, MAT.IRON);
  sculptHangingStrip(g, 7, 16, cz, 8, (i) => (i === 7 ? bronzeBright(7, 9, cz) : cordGold(7, 16 - i, cz)), (i) => (i === 7 ? MAT.BRASS : MAT.SILK));

  return {
    grid: g,
    gripVox: [24, 7, cz],
    secondaryVox: null,
    tipVox: null,
    axis: [1, 0, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. Steppe Nomad Painted Rawhide Frame Tambourine (`ins_stp_nomad_frame_tambourine`)
// ============================================================================
function nomadFrameTambourine(vs) {
  const g = createWeaponGrid(56, 48, 22, vs);
  const cx = 28;
  const cy = 20;
  const cz = 11;
  const rOut = 19.2;
  const rIn = 16.0;
  const zBack = 6;
  const zFront = 14;

  const elm = pTimber(0x7c4824, 0.10);
  const elmLight = pTimber(0x9e6234, 0.09);
  const elmRim = pEndgrain(0x5b331a, 0.09);
  const brass = pMetal(0xe2b444, 0.09);
  const brassDeep = pMetal(0xb5842a, 0.10);
  const iron = pMetal(0x3a3d42, 0.10);
  const rawhide = pLeather(0xdab068, 0.07);
  const crimson = pLeather(0x9e281f, 0.08);
  const turquoise = pGlaze(0x288482, 0.08);
  const ivory = pLeather(0xeee0c4, 0.06);
  const silkCrimson = pFabric(0xa62a20, 0.10);
  const silkOchre = pFabric(0xd89e38, 0.09);
  const silkTeal = pFabric(0x267e7e, 0.09);

  // Bent-wood circular frame hoop (grounded cleanly with sturdy flat base arc at y = 0..2)
  for (let y = 0; y <= cy + 22; y += 1) {
    for (let x = cx - 22; x <= cx + 22; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d >= rIn && d <= rOut) {
        const ang = Math.atan2(dy, dx);
        for (let z = zBack; z <= zFront - 1; z += 1) {
          const isBackEdge = z === zBack;
          const isFrontEdge = z === zFront - 1;
          const stitch = isBackEdge && d <= rIn + 0.9 && Math.abs(Math.sin(ang * 10)) > 0.82;
          const col = stitch
            ? rawhide(x, y, z)
            : isBackEdge
              ? elmRim(x, y, z)
              : isFrontEdge
                ? elmLight(x, y, z)
                : elm(x, y, z);
          const mat = stitch ? MAT.LEATHER : isBackEdge ? MAT.ENDGRAIN : MAT.TIMBER;
          setVox(g, x, y, z, col, mat);
        }
        // Perimeter brass rawhide-holding tacks encircling the front rim
        if (d >= rOut - 1.0 && Math.abs(Math.sin(ang * 12)) > 0.94) {
          setVox(g, x, y, zFront, brass(x, y, zFront), MAT.BRASS);
        }
      }
    }
  }

  // Grounded carved wooden base foot pad (y = 0..2) stabilizing the upright frame hoop
  boxVox(g, cx - 7, 0, zBack, cx + 7, 2, zFront - 1, elmRim, MAT.ENDGRAIN);
  boxVox(g, cx - 6, 0, zBack + 1, cx + 6, 1, zFront - 2, brassDeep, MAT.BRASS);

  // 7 symmetrical carved open-slot jingle windows with paired hammered brass zill discs!
  // Angles skip bottom thumb-grip sector (-90 deg)
  const jingleDegs = [-24, 14, 52, 90, 128, 166, 204];
  for (const deg of jingleDegs) {
    const rad = (deg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const tx = -uy;
    const ty = ux;
    const midR = (rIn + rOut) * 0.5;
    const jcx = cx + ux * midR;
    const jcy = cy + uy * midR;
    // Carve real open window through middle Z depth of wooden hoop cheeks
    for (let s = -2.6; s <= 2.6; s += 0.7) {
      for (let rr = rIn - 0.5; rr <= rOut + 0.5; rr += 0.7) {
        const wx = Math.round(cx + ux * rr + tx * s);
        const wy = Math.round(cy + uy * rr + ty * s);
        for (let z = zBack + 2; z <= zFront - 3; z += 1) {
          if (wx >= 0 && wx < g.dimX && wy >= 0 && wy < g.dimY) {
            g.clear(wx, wy, z);
          }
        }
      }
    }
    // Iron pivot axle bridging cleanly between top and bottom wood cheeks
    const pA = [jcx - tx * 3.2, jcy - ty * 3.2, cz - 1];
    const pB = [jcx + tx * 3.2, jcy + ty * 3.2, cz - 1];
    lineVox(g, pA, pB, iron, MAT.IRON);
    // Paired hammered brass jingle discs (stacked double zills visibly gleaming outside rim!)
    for (const zOff of [-1.0, 1.0]) {
      const zDisc = Math.round(cz - 1 + zOff);
      for (let s = -2.1; s <= 2.1; s += 0.7) {
        for (let rn = -1.5; rn <= 2.8; rn += 0.7) {
          if (s * s + rn * rn <= 5.4) {
            const dx = Math.round(jcx + tx * s + ux * rn);
            const dy = Math.round(jcy + ty * s + uy * rn);
            setVox(g, dx, dy, zDisc, zOff > 0 ? brass(dx, dy, zDisc) : brassDeep(dx, dy, zDisc), MAT.BRASS);
          }
        }
      }
    }
  }

  // Painted Ochre & Crimson Rawhide Drumhead (+Z face, z = zFront - 1 .. zFront)
  for (let y = cy - 17; y <= cy + 17; y += 1) {
    for (let x = cx - 17; x <= cx + 17; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > rIn + 0.35) continue;
      // Inner stretched rawhide backing visible inside rear cavity
      setVox(g, x, y, zFront - 1, rawhide(x, y, zFront - 1), MAT.LEATHER);
      // Outer painted steppe nomad sun-wheel & wolf-track compass motif
      const ang = Math.atan2(dy, dx);
      let col = rawhide(x, y, zFront);
      let mat = MAT.LEATHER;
      if (d >= 13.8) {
        // Outer crimson & ochre sawtooth steppe border
        const tooth = ((ang + Math.PI) / (Math.PI * 2)) * 24;
        const tri = Math.abs((tooth % 1) - 0.5) * 2;
        if (d >= 13.8 + tri * 1.8) {
          col = crimson(x, y, zFront);
        }
      } else if (d >= 11.4 && d <= 12.8) {
        col = turquoise(x, y, zFront);
        mat = MAT.GLAZE;
      } else if (d >= 9.6 && d <= 10.6) {
        col = Math.abs(Math.sin(ang * 8)) > 0.72 ? ivory(x, y, zFront) : rawhide(x, y, zFront);
      } else if (d <= 8.8) {
        // Crisp 8-rayed crimson-and-ochre steppe solar star
        const ray = Math.abs(Math.cos(ang * 4));
        if (d <= 2.4) {
          col = d <= 1.2 ? turquoise(x, y, zFront) : crimson(x, y, zFront);
          mat = d <= 1.2 ? MAT.GLAZE : MAT.LEATHER;
        } else if (d <= 3.6) {
          col = brass(x, y, zFront);
          mat = MAT.BRASS;
        } else if (d <= 3.8 + ray * 5.0) {
          col = ray > 0.65 ? crimson(x, y, zFront) : ivory(x, y, zFront);
        }
      }
      setVox(g, x, y, zFront, col, mat);
    }
  }

  // Rear carved cross-brace handgrip & leather-wrapped thumb grip inside open drum back
  boxVox(g, cx - 15, cy - 11, zBack + 1, cx + 15, cy - 9, zBack + 2, elmLight, MAT.TIMBER);
  boxVox(g, cx - 5, cy - 11, zBack, cx + 5, cy - 9, zBack + 3, elm, MAT.TIMBER);
  boxVox(g, cx - 4, cy - 12, zBack, cx + 4, cy - 8, zBack + 2, crimson, MAT.LEATHER);
  // Subtle cross rawhide tension lacing radiating to bottom & upper rim inside cavity
  lineVox(g, [cx - 10, cy - 9, zBack + 1], [cx - 14, cy + 5, zBack + 1], rawhide, MAT.LEATHER);
  lineVox(g, [cx + 10, cy - 9, zBack + 1], [cx + 14, cy + 5, zBack + 1], rawhide, MAT.LEATHER);

  // Flowing crimson, ochre & turquoise silk tassels tied hugging closely beside rim cheeks
  const tasselAnchors = [
    { side: -1, x: cx - 19, y: cy - 3, len: 13, col: silkCrimson, alt: silkOchre },
    { side: -1, x: cx - 17, y: cy - 10, len: 7, col: silkTeal, alt: silkCrimson },
    { side: 1, x: cx + 19, y: cy - 3, len: 13, col: silkCrimson, alt: silkOchre },
    { side: 1, x: cx + 17, y: cy - 10, len: 7, col: silkTeal, alt: silkCrimson },
  ];
  for (const t of tasselAnchors) {
    // Compact brass tie-ring hugging the outer wooden hoop curve cleanly
    boxVox(g, t.x - (t.side > 0 ? 1 : 0), t.y, cz - 1, t.x + (t.side < 0 ? 1 : 0), t.y + 1, cz + 1, brass, MAT.BRASS);
    const tx = t.x + t.side;
    setVox(g, tx, t.y, cz, brass(tx, t.y, cz), MAT.BRASS);
    // Bead collar + layered silk tassel strip
    setVox(g, tx, t.y - 1, cz, turquoise(tx, t.y - 1, cz), MAT.GLAZE);
    sculptHangingStrip(
      g,
      tx,
      t.y - 2,
      cz,
      t.len,
      (i, len) => (i === len - 1 ? brass(tx, t.y - 2 - i, cz) : i % 3 === 0 ? t.alt(tx, t.y - 2 - i, cz) : t.col(tx, t.y - 2 - i, cz)),
      (i, len) => (i === len - 1 ? MAT.BRASS : MAT.SILK)
    );
    // Layered splayed silk fringe near tassel hem
    const hemY = t.y - 1 - t.len;
    if (hemY >= 2) {
      setVox(g, tx, hemY + 1, cz + 1, t.col(tx, hemY + 1, cz + 1), MAT.SILK);
      setVox(g, tx, hemY + 1, cz - 1, t.alt(tx, hemY + 1, cz - 1), MAT.SILK);
      setVox(g, tx, hemY, cz + 1, t.alt(tx, hemY, cz + 1), MAT.SILK);
    }
  }

  return {
    grid: g,
    gripVox: [cx, 3, cz - 1],
    secondaryVox: null,
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. Underdark Myconid Bioluminescent Chime Kalimba (`ins_udk_myconid_chime_kalimba`)
// ============================================================================
function kalimbaHalfWidth(y) {
  if (y < 0 || y > 45) return 0;
  // Grounded rounded lower lobe -> ergonomic palm waist (y=25) -> scalloped shelf-mushroom crown (y=36)
  if (y <= 15) {
    return 9.5 + 7.5 * Math.sqrt(Math.max(0, y / 15));
  }
  if (y <= 25) {
    const t = (y - 15) / 10;
    return 17.0 - Math.sin(t * Math.PI * 0.5) * 2.5;
  }
  if (y <= 36) {
    const t = (y - 25) / 11;
    const scallop = Math.sin(t * Math.PI * 3) * 0.7;
    return 14.5 + Math.sin(t * Math.PI * 0.5) * 5.0 + scallop;
  }
  const t = (y - 36) / 9;
  return Math.max(4.5, 19.5 * Math.sqrt(Math.max(0, 1 - t * t * 0.9)));
}

function myconidChimeKalimba(vs) {
  const g = createWeaponGrid(50, 56, 24, vs);
  const cx = 25;
  const zBack = 5;
  const zFront = 14;
  const cz = 10;
  const shelfDark = pTimber(0x3a2442, 0.11);
  const shelfMid = pTimber(0x563861, 0.11);
  const shelfLight = pEndgrain(0x735280, 0.09);
  const gillCap = pScale(0x8a6fa0, 0.10);
  const silver = pMetal(0xcbd6e4, 0.08);
  const silverBright = pMetal(0xe8f1f8, 0.06);
  const iron = pMetal(0x31343d, 0.10);
  const crystalCyan = pGlaze(0x55d8e8, 0.08);
  const glowCyan = 0x24ead2;
  const glowBright = 0xa2fff4;

  // Sculpted bioluminescent shelf-wood resonator body with vaulted fungal carapace back
  for (let y = 0; y <= 45; y += 1) {
    const hw = kalimbaHalfWidth(y);
    const x0 = Math.floor(cx - hw);
    const x1 = Math.ceil(cx + hw);
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const u = dx / Math.max(1, hw);
      const backDepth = Math.round(3.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.85)));
      const localBack = zBack + (3 - backDepth);
      const growthRing = Math.round(Math.hypot(dx * 0.85, (y - 36) * 1.15)) % 5 === 0;
      const isEdge = Math.abs(dx) >= hw - 1.5 || y <= 2 || y >= 43;

      for (let z = localBack; z <= zFront; z += 1) {
        if (!isEdge && z > localBack + 1 && z < zFront - 1) {
          // Hollowed acoustic resonance chamber interior
          setVox(g, x, y, z, iron(x, y, z), MAT.IRON);
          continue;
        }
        if (z <= localBack + 1) {
          // Vaulted bracket-fungus back shell with curved lamellae & subtle muted cyan gill tips
          const distBack = Math.hypot(dx * 0.9, y - 36);
          const isGillRib = z === localBack && Math.abs(Math.sin(Math.atan2(y - 38, dx) * 7)) > 0.92 && y >= 8 && y <= 39;
          const isTipGlow = isGillRib && distBack > 20 && distBack < 24;
          if (isTipGlow) {
            setVox(g, x, y, z, glowCyan, MAT.EMISSIVE);
          } else if (isGillRib) {
            setVox(g, x, y, z, crystalCyan(x, y, z), MAT.GLAZE);
          } else if (growthRing) {
            setVox(g, x, y, z, gillCap(x, y, z), MAT.CHITIN);
          } else {
            setVox(g, x, y, z, shelfDark(x, y, z), MAT.TIMBER);
          }
        } else if (isEdge) {
          setVox(g, x, y, z, y <= 1 ? iron(x, y, z) : (growthRing ? shelfLight(x, y, z) : shelfDark(x, y, z)), y <= 1 ? MAT.IRON : growthRing ? MAT.ENDGRAIN : MAT.TIMBER);
        } else {
          // Front soundboard: dark plum shelf-wood with muted teal spore veins so all 9 emissive tines pop
          const ang = Math.atan2(y - 15, dx);
          const dist = Math.hypot(dx, y - 15);
          const isVein = z === zFront && dist > 6.0 && dist < 13.5 && Math.abs(Math.sin(ang * 4)) > 0.97;
          if (isVein) {
            setVox(g, x, y, z, 0x206878, MAT.GLAZE);
          } else if (growthRing && z === zFront) {
            setVox(g, x, y, z, shelfLight(x, y, z), MAT.ENDGRAIN);
          } else {
            setVox(g, x, y, z, shelfMid(x, y, z), MAT.TIMBER);
          }
        }
      }
    }
  }

  // Grounded carved shelf-wood & iron base rest (y = 0..2)
  boxVox(g, cx - 8, 0, zBack + 1, cx + 8, 2, zFront, shelfDark, MAT.TIMBER);
  boxVox(g, cx - 6, 0, zBack + 2, cx + 6, 1, zFront - 1, silver, MAT.STEEL);

  // Recessed central spore-cluster acoustic sound-hole (cx, 15) framed in forged silver
  for (let y = 9; y <= 21; y += 1) {
    for (let x = cx - 6; x <= cx + 6; x += 1) {
      const d = Math.hypot(x - cx, y - 15);
      if (d <= 4.3) {
        g.clear(x, y, zFront);
        g.clear(x, y, zFront - 1);
        setVox(g, x, y, zFront - 2, iron(x, y, zFront - 2), MAT.IRON);
      } else if (d <= 5.4) {
        const spark = Math.abs(Math.sin(Math.atan2(y - 15, x - cx) * 6)) > 0.9;
        setVox(g, x, y, zFront, spark ? glowCyan : silver(x, y, zFront), spark ? MAT.EMISSIVE : MAT.STEEL);
      }
    }
  }

  // Forged-silver arched pressure-bar bridge & bolted tine clamp (y = 33..39, z = zFront..zFront+2)
  boxVox(g, cx - 14, 34, zFront + 1, cx + 14, 35, zFront + 2, silver, MAT.STEEL);
  boxVox(g, cx - 14, 37, zFront + 1, cx + 14, 39, zFront + 2, silverBright, MAT.STEEL);
  boxVox(g, cx - 13, 35, zFront + 1, cx + 13, 37, zFront + 1, iron, MAT.IRON);
  for (const rx of [-12, -6, 0, 6, 12]) {
    setVox(g, cx + rx, 38, zFront + 3, silverBright(cx + rx, 38, zFront + 3), MAT.STEEL);
    setVox(g, cx + rx, 34, zFront + 3, iron(cx + rx, 34, zFront + 3), MAT.IRON);
  }
  // Iron side clamp brackets locking pressure bar into mushroom shelf flanks
  boxVox(g, cx - 15, 34, zFront - 1, cx - 14, 39, zFront + 2, iron, MAT.IRON);
  boxVox(g, cx + 14, 34, zFront - 1, cx + 15, 39, zFront + 2, iron, MAT.IRON);

  // 9 Graduated Forged-Silver & Glowing Cyan Crystal Tuning Tines (2-vox open air gaps!)
  const tineOffsets = [-12, -9, -6, -3, 0, 3, 6, 9, 12];
  for (const dx of tineOffsets) {
    const tx = cx + dx;
    const tipY = Math.round(9 + Math.abs(dx) * 1.15);
    // Solid metallic root clamped inside bridge pressure bar (y = 34..38)
    boxVox(g, tx, 34, zFront + 2, tx, 38, zFront + 3, silverBright, MAT.STEEL);
    // Raised vibrating tine lifted proud above the sound-hole (z = zFront + 3)
    for (let y = 33; y >= tipY; y -= 1) {
      const len = 33 - tipY;
      const frac = len > 0 ? (33 - y) / len : 1;
      if (frac < 0.35) {
        setVox(g, tx, y, zFront + 3, silverBright(tx, y, zFront + 3), MAT.STEEL);
      } else if (frac < 0.72) {
        setVox(g, tx, y, zFront + 3, crystalCyan(tx, y, zFront + 3), MAT.QUARTZ);
      } else {
        setVox(g, tx, y, zFront + 3, y === tipY ? glowBright : glowCyan, MAT.EMISSIVE);
      }
    }
    // Luminous 2-vox bent thumb-pluck tip at very end of every tine for crisp LOD0/LOD1 glow
    setVox(g, tx, tipY, zFront + 4, glowBright, MAT.EMISSIVE);
    setVox(g, tx, tipY + 1, zFront + 4, glowCyan, MAT.EMISSIVE);
  }

  // Upper forged-silver crystal chime halo arch & 3 glowing suspended chime buds
  const archPts = [
    { x: cx - 12, y: 42, z: cz, r: 1.0 },
    { x: cx - 10, y: 48, z: cz, r: 0.9 },
    { x: cx - 5, y: 52, z: cz, r: 0.85 },
    { x: cx, y: 53, z: cz, r: 0.9 },
    { x: cx + 5, y: 52, z: cz, r: 0.85 },
    { x: cx + 10, y: 48, z: cz, r: 0.9 },
    { x: cx + 12, y: 42, z: cz, r: 1.0 },
  ];
  sculptTaperedTube(g, archPts, (_gt, x, y, z) => silverBright(x, y, z), MAT.STEEL);

  // 3 crystal chime resonator buds anchored directly beneath the arch via solid silver pins
  for (const [bx, archY, budLen] of [[cx - 5, 52, 4], [cx, 53, 5], [cx + 5, 52, 4]]) {
    lineVox(g, [bx, archY, cz], [bx, archY - budLen, cz], silver, MAT.STEEL);
    setVox(g, bx, archY - budLen + 1, cz, crystalCyan(bx, archY - budLen + 1, cz), MAT.QUARTZ);
    setVox(g, bx, archY - budLen, cz, glowBright, MAT.EMISSIVE);
    setVox(g, bx, archY - budLen - 1, cz, glowCyan, MAT.EMISSIVE);
  }

  return {
    grid: g,
    gripVox: [cx - 14, 25, 10],
    secondaryVox: [cx + 14, 25, 10],
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const CULTURAL_INSTRUMENT_BUILDERS = Object.freeze({
  ins_des_oasis_carved_oud: oasisCarvedOud,
  ins_alp_frostgate_curved_bugle: frostgateCurvedBugle,
  ins_elv_silverwoods_star_lyre: silverwoodsStarLyre,
  ins_dwf_copperanvil_brass_hunt_horn: copperanvilBrassHuntHorn,
  ins_stp_nomad_frame_tambourine: nomadFrameTambourine,
  ins_udk_myconid_chime_kalimba: myconidChimeKalimba,
});
