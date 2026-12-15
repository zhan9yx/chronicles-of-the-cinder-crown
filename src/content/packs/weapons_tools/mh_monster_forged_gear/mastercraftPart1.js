/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 13 (Carbon-02):
 * Part 1 / 2 V3 Mastercraft upgrade for the first 16 monster-forged weapons and
 * greatshields in `pack_c6_mh_monster_forged_gear`:
 *  - Entry #2 (`c6_mhg_wep_frosthorn_greatsword`, `frosthorn.js`) is an official
 *    Golden Exemplar and is passed through 100% untouched.
 *  - The remaining 15 entries (#1 and #3..#16) are sculpted at 0.0065m-0.0085m
 *    micro-voxel pitch with layered monster anatomy, beveled edges, fullers,
 *    cord-wrapped grips, and strict single-component 6-neighbor connectivity.
 *
 * Strict hygiene: pure ASCII comments, zero smooth-primitive tokens, zero external IP terms.
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_GLOW = 'emissive_core';
export const GOLDEN_EXEMPLAR_FROSTHORN_ID = 'c6_mhg_wep_frosthorn_greatsword';

const M = Object.freeze({
  // Forged metals, steels & bronzes
  darkIron: paint('metal', 0x2c323d),
  forgedSteel: paint('metal', 0x6e7887),
  brightEdge: paint('metal', 0xdce6f2),
  obsidianGlass: paint('glaze', 0x1e1c29),
  obsidianViolet: paint('glaze', 0x3b3154),
  agedBronze: paint('metal', 0xa67938),
  burnishedGold: paint('metal', 0xd6a236),
  paleGold: paint('metal', 0xf2d98c),
  silverAlloy: paint('metal', 0xaab6c9),

  // Monster carapaces, scales, bones, hides & mosses
  basaltScute: paint('ashlar', 0x5c5349),
  basaltDeep: paint('ashlar', 0x38322c),
  ivoryBone: paint('plaster', 0xe6decb),
  agedBone: paint('timber', 0xc2b499),
  wyvernRedScale: paint('scale', 0xb82c26),
  wyvernDarkScale: paint('scale', 0x611715),
  crabShellSienna: paint('scale', 0x8f5636),
  crabShellUmber: paint('scale', 0x4f3120),
  beetleRoyalViolet: paint('glaze', 0x4e397a),
  beetleDeepIndigo: paint('glaze', 0x281e45),
  raptorSlatePlume: paint('feather', 0x454a59),
  raptorNightVelvet: paint('fur', 0x252733),
  lionGoldMane: paint('fur', 0xd9a12b),
  lionUmberHide: paint('fur', 0x694a18),
  charredShell: paint('ashlar', 0x36302e),
  scorpionOchre: paint('scale', 0xa87c44),
  scorpionUmber: paint('scale', 0x5c3f22),
  mantisJadeChitin: paint('scale', 0x388c65),
  mantisDeepChitin: paint('scale', 0x1d4d37),
  hawkTealPinion: paint('feather', 0x388f8c),
  hawkDeepPinion: paint('feather', 0x1e5052),
  spiderDarkChitin: paint('scale', 0x333744),
  spiderPlumHide: paint('fur', 0x46344d),
  boulderGranite: paint('ashlar', 0x686158),
  forestMoss: paint('thatch', 0x46853f),
  salamanderViolet: paint('scale', 0x612b69),
  salamanderDeep: paint('scale', 0x321538),
  sandwyrmGoldHorn: paint('scale', 0xc99532),
  sandwyrmBronzeHorn: paint('scale', 0x75521a),
  oakTimber: paint('timber', 0x694930),
  leatherBrown: paint('fur', 0x5c3d28),
  leatherCrimson: paint('fur', 0x61221f),
  leatherIndigo: paint('fur', 0x2c3347),

  // Emissive elemental veins, crystal cores, toxins & lightning arcs
  glowMagmaOrange: paint('glaze', 0xff6224),
  glowMagmaGold: paint('glaze', 0xffc94a),
  glowFlameAmber: paint('glaze', 0xff9d3b),
  glowMireJade: paint('glaze', 0x6ee8cc),
  glowPrismCyan: paint('glaze', 0x4ee3db),
  glowPrismViolet: paint('glaze', 0xc496ff),
  glowMoonSilver: paint('glaze', 0xdce8ff),
  glowThunderCyan: paint('glaze', 0x47d8ff),
  glowThunderGold: paint('glaze', 0xfff078),
  glowVenomLime: paint('glaze', 0xa4ff59),
  glowVenomMagenta: paint('glaze', 0xe0469b),
  glowGaleAqua: paint('glaze', 0x80f5e4),
  glowCrimsonCore: paint('glaze', 0xe0483d),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function setV(g, x, y, z, mat, chan = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, typeof mat === 'function' ? mat(ix, iy, iz) : mat, chan);
}

/**
 * Guarantees a single 6-connected component by keeping strictly the largest 6-BFS component.
 */
function ensureSingleComponent(g) {
  const { cells, dimX: X, dimZ: Z } = g;
  const S = X * Z;
  const labels = new Uint16Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let compId = 0;
  let bestTag = 0;
  let bestSize = 0;

  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || labels[i]) continue;
    compId += 1;
    const tag = compId < 65535 ? compId : 65535;
    let head = 0;
    let tail = 0;
    labels[i] = tag;
    queue[tail++] = i;
    while (head < tail) {
      const cur = queue[head++];
      const u = cur % X;
      const v = Math.floor(cur / X) % Z;
      if (u > 0 && cells[cur - 1] && !labels[cur - 1]) { labels[cur - 1] = tag; queue[tail++] = cur - 1; }
      if (u < X - 1 && cells[cur + 1] && !labels[cur + 1]) { labels[cur + 1] = tag; queue[tail++] = cur + 1; }
      if (v > 0 && cells[cur - X] && !labels[cur - X]) { labels[cur - X] = tag; queue[tail++] = cur - X; }
      if (v < Z - 1 && cells[cur + X] && !labels[cur + X]) { labels[cur + X] = tag; queue[tail++] = cur + X; }
      if (cur >= S && cells[cur - S] && !labels[cur - S]) { labels[cur - S] = tag; queue[tail++] = cur - S; }
      if (cur + S < cells.length && cells[cur + S] && !labels[cur + S]) { labels[cur + S] = tag; queue[tail++] = cur + S; }
    }
    if (tail > bestSize) {
      bestSize = tail;
      bestTag = tag;
    }
  }

  if (compId > 1) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] && labels[i] !== bestTag) cells[i] = 0;
    }
  }
}

/**
 * Stamps a vertical turned profile stack `[[y0, r0], [y1, r1], ...]` centered at `(cx, cz)`.
 */
function stampAxisProfile(g, cx, cz, profile, mat, chan = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.6, r, mat, chan);
    }
  }
}

/**
 * Sculpts a spiral cord-wrapped weapon grip between `y0` and `y1`.
 */
function stampCordGrip(g, cx, cz, y0, y1, rx, rz, wrapA, wrapB, collarMat = M.agedBronze) {
  for (let y = y0; y <= y1; y += 1) {
    g.ellipsoid(cx, y, cz, rx, 0.7, rz, wrapA, 1);
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      const band = (y + Math.round(i * 0.75)) % 5 === 0;
      if (band) {
        setV(g, cx + Math.cos(a) * (rx + 0.45), y, cz + Math.sin(a) * (rz + 0.45), wrapB, 1);
      }
    }
  }
  g.ellipsoid(cx, y0, cz, rx + 1.3, 1.4, rz + 1.3, collarMat, 1);
  g.ellipsoid(cx, y1, cz, rx + 1.4, 1.5, rz + 1.4, collarMat, 1);
}

/* ============================================================================
 * 15 BESPOKE MONSTER-FORGED V3 WEAPON & GREATSHIELD SCULPTORS
 * ========================================================================== */

// 1. c6_mhg_wep_cragback_warhammer (Cragback Lizard Basalt Warhammer)
function buildCragbackWarhammer(id, ctx) {
  const g = grid(74, 150, 44, 0.0080);
  const cx = 36;
  const cz = 22;

  // Tail-vertebra bone & dark-iron counterweight pommel + two-handed lizard-hide grip + reinforced neck
  stampAxisProfile(g, cx, cz, [[0, 2.2], [5, 6.2], [11, 3.8], [15, 3.2]], M.darkIron);
  g.ellipsoid(cx, 6, cz, 6.8, 2.2, 5.2, M.agedBone, 1);
  stampCordGrip(g, cx, cz, 15, 68, 3.2, 3.0, M.leatherBrown, M.agedBone, M.agedBronze);
  for (const vy of [32, 50]) {
    g.ellipsoid(cx, vy, cz, 4.4, 1.6, 4.2, M.ivoryBone, 1);
  }
  stampAxisProfile(g, cx, cz, [[68, 3.5], [96, 4.2], [102, 6.5]], M.darkIron);
  // Iron side langet straps clasping the hammerhead
  g.box(cx - 2, 74, cz - 4, cx + 2, 104, cz + 4, M.forgedSteel, 1);

  // Massive asymmetric Cragback Lizard basalt dorsal carapace maul head (y = 98..138, x = 11..63)
  for (let y = 98; y <= 136; y += 1) {
    const yn = (y - 117) / 19;
    const hFade = Math.max(0.45, 1 - yn * yn * 0.42);
    const xLeft = Math.round(cx - 24 * hFade);
    const xRight = Math.round(cx + 25 * hFade);
    const zHalf = Math.round(13 * hFade);
    for (let x = xLeft; x <= xRight; x += 1) {
      for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
        if (Math.abs(x - cx) > 20 && Math.abs(z - cz) > zHalf - 3) continue;
        // Glowing tectonic geothermal cracks across the basalt carapace
        const crack = Math.abs(Math.sin(x * 0.24 + y * 0.19) + Math.cos(z * 0.28 - y * 0.14)) < 0.16;
        const isFrontFace = x >= xRight - 3;
        if (isFrontFace) {
          setV(g, x, y, z, M.forgedSteel, 1);
        } else if (crack && y > 102 && y < 133) {
          setV(g, x, y, z, (x + y) % 2 === 0 ? M.glowMagmaGold : M.glowMagmaOrange, MAT_GLOW);
        } else {
          const scuteLayer = Math.floor((y - 98) / 8) % 2 === 0;
          setV(g, x, y, z, scuteLayer ? M.basaltScute : M.basaltDeep, 1);
        }
      }
    }
  }

  // Front tenderizer bone-tooth studs (+X striking face) & rear stepped osteoderm dorsal spikes (-X poll & top crest)
  for (const ty of [105, 117, 129]) {
    for (const tz of [cz - 6, cz, cz + 6]) {
      g.box(cx + 22, ty - 2, tz - 2, cx + 26, ty + 2, tz + 2, M.ivoryBone, 1);
    }
  }
  for (const [sy, len] of [[106, 10], [117, 12], [128, 9]]) {
    g.sculptTaperedSpine(
      [{ x: cx - 18, y: sy, z: cz, r: 4.5 }, { x: cx - 18 - len, y: sy + 2, z: cz, r: 1.2 }],
      { stepsPerSeg: 8, colorFn: (x, y, z) => M.agedBone(x, y, z) }
    );
  }
  // Top tail-vertebra crown spike & glowing thermal core vent
  g.sculptTaperedSpine(
    [{ x: cx, y: 134, z: cz, r: 6.0 }, { x: cx - 2, y: 147, z: cz, r: 1.4 }],
    { stepsPerSeg: 10, colorFn: (x, y, z) => M.ivoryBone(x, y, z) }
  );
  g.ellipsoid(cx + 2, 117, cz + 13, 4.5, 5.5, 2.2, M.glowMagmaOrange, MAT_GLOW);
  g.ellipsoid(cx + 2, 117, cz - 13, 4.5, 5.5, 2.2, M.glowMagmaOrange, MAT_GLOW);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 3. c6_mhg_wep_redscale_katana (Redscale Wyvern Dorsal Tachi)
function buildRedscaleKatana(id, ctx) {
  const g = grid(48, 188, 26, 0.0075);
  const cx = 20;
  const cz = 13;

  // Wyvern-claw pommel + crimson diamond-wrapped tsuka hilt over ivory bone panels (y = 0..43)
  stampAxisProfile(g, cx, cz, [[0, 1.8], [4, 4.2], [8, 2.8]], M.agedBronze);
  for (let y = 8; y <= 42; y += 1) {
    g.box(cx - 2, y, cz - 2, cx + 2, y, cz + 2, M.ivoryBone, 1);
    const wrap = (y % 5 < 3);
    if (wrap) {
      g.box(cx - 3, y, cz - 2, cx + 3, y, cz + 2, M.leatherCrimson, 1);
    }
  }

  // Winged wyvern-bone & bronze flame-scroll tsuba handguard (y = 43..48)
  g.ellipsoid(cx + 1, 45, cz, 11, 2.2, 6.5, M.agedBronze, 1);
  g.sculptTaperedSpine(
    [{ x: cx - 4, y: 45, z: cz, r: 3.0 }, { x: cx - 14, y: 52, z: cz, r: 1.2 }],
    { stepsPerSeg: 8, colorFn: (x, y, z) => M.wyvernRedScale(x, y, z) }
  );
  g.sculptTaperedSpine(
    [{ x: cx + 5, y: 45, z: cz, r: 2.8 }, { x: cx + 13, y: 41, z: cz, r: 1.1 }],
    { stepsPerSeg: 8, colorFn: (x, y, z) => M.ivoryBone(x, y, z) }
  );
  g.ellipsoid(cx + 1, 49, cz, 3.8, 2.8, 3.4, M.glowMagmaGold, MAT_GLOW);

  // Curved single-edged sori tachi blade (y = 48..183) with serrated wyvern reverse-scales on -X spine
  for (let y = 48; y <= 183; y += 1) {
    const t = (y - 48) / 135;
    // Graceful traditional tachi sori curve sweeping toward +X
    const sori = Math.pow(t, 1.65) * 11;
    const bx = Math.round(cx + sori);
    const width = y > 164 ? Math.max(1, Math.ceil((184 - y) * 0.36)) : 7;
    for (let dx = -width; dx <= width; dx += 1) {
      // +X is razor quenched cutting edge; -X is thick armored wyvern-scale spine
      const u = (dx + width) / Math.max(1, 2 * width);
      const halfThick = u > 0.78 ? 0 : u > 0.52 ? 1 : 2;
      const mat = u > 0.76 ? M.brightEdge : u > 0.42 ? M.forgedSteel : M.wyvernDarkScale;
      g.box(bx + dx, y, cz - halfThick, bx + dx, y, cz + halfThick, mat, 1);
      // Glowing fire-oil fuller groove along mid-blade
      if (Math.abs(dx + 1) <= 0 && y < 166 && y % 2 === 0) {
        setV(g, bx + dx, y, cz + 2, M.glowFlameAmber, MAT_GLOW);
        setV(g, bx + dx, y, cz - 2, M.glowFlameAmber, MAT_GLOW);
      }
    }
    // Serrated crimson dorsal wyvern reverse-scale barbs jutting along -X mune every 9 cells
    if (y >= 56 && y <= 164 && (y - 56) % 9 === 0) {
      g.sculptTaperedSpine(
        [
          { x: bx - width + 1, y, z: cz, r: 2.3 },
          { x: bx - width - 4, y: y + 5, z: cz, r: 1.0 },
        ],
        { stepsPerSeg: 6, colorFn: (xx, yy, zz) => M.wyvernRedScale(xx, yy, zz) }
      );
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 4. c6_mhg_shd_mire_crab_greatshield (Mire King-Crab Pincer Greatshield)
function buildMireCrabGreatshield(id, ctx) {
  const g = grid(80, 140, 36, 0.0080);
  const cx = 40;
  const cz = 18;

  // Asymmetric Mire King-Crab crusher claw carapace tower shield grounded on twin chitin spurs (y = 0..134)
  for (let y = 6; y <= 132; y += 1) {
    const yn = (y - 68) / 64;
    const archW = Math.round(31 * Math.sqrt(Math.max(0.14, 1 - yn * yn * 0.78)));
    for (let dx = -archW; dx <= archW + 3; dx += 1) {
      // Carve blade-catching pincer cleft notch on upper-right (+X) jaw between y = 68..112
      const inJawCleft = dx > archW - 11 && y > 68 && y < 114 && Math.abs(y - 91) < 18 - (dx - (archW - 11)) * 0.4;
      if (inJawCleft) continue;

      const u = dx / Math.max(1, archW + 3);
      const domeZ = Math.round((1 - u * u) * 7);
      const zFront = cz + domeZ;
      // Oak inner backing shell (-Z) + thick domed crab-chitin outer armor (+Z)
      g.box(cx + dx, y, zFront - 4, cx + dx, y, zFront - 3, M.oakTimber, 1);
      const ridge = (Math.floor((y + Math.abs(dx) * 0.45) / 11) % 2 === 0);
      g.box(cx + dx, y, zFront - 2, cx + dx, y, zFront, ridge ? M.crabShellSienna : M.crabShellUmber, 1);

      // Aged bronze riveted border frame
      if (Math.abs(dx) >= archW - 1 || y <= 9 || y >= 129) {
        setV(g, cx + dx, y, zFront + 1, M.agedBronze, 1);
      }
    }
  }

  // Twin grounded bottom chitinous crab-spur feet touching y = 0..8
  for (const sx of [cx - 15, cx + 15]) {
    g.sculptTaperedSpine(
      [{ x: sx, y: 10, z: cz + 3, r: 4.5 }, { x: sx, y: 0, z: cz + 4, r: 2.2 }],
      { stepsPerSeg: 8, colorFn: (x, y, z) => M.ivoryBone(x, y, z) }
    );
  }

  // Seven interlocking calcified white crab-crusher teeth lining the +X pincer jaw cleft
  for (const ty of [70, 77, 84, 98, 105, 112]) {
    const dir = ty < 91 ? 1 : -1;
    g.sculptTaperedSpine(
      [
        { x: cx + 22, y: ty, z: cz + 4, r: 3.2 },
        { x: cx + 27, y: ty + dir * 4, z: cz + 5, r: 1.4 },
      ],
      { stepsPerSeg: 6, colorFn: (x, y, z) => M.ivoryBone(x, y, z) }
    );
  }

  // Front riveted bronze heraldic boss & glowing seafoam-jade mire crystal veins (+Z)
  g.ellipsoid(cx - 3, 72, cz + 8, 10, 13, 3.2, M.agedBronze, 1);
  g.ellipsoid(cx - 3, 72, cz + 10, 5.5, 8.0, 2.5, M.glowMireJade, MAT_GLOW);
  for (const s of [-1, 1]) {
    strand(g, [[cx - 3, 72, cz + 9], [cx - 3 + s * 13, 94, cz + 6], [cx - 3 + s * 17, 114, cz + 4]], M.glowMireJade, 1.0, MAT_GLOW);
    strand(g, [[cx - 3, 72, cz + 9], [cx - 3 + s * 12, 46, cz + 6], [cx - 3 + s * 15, 26, cz + 4]], M.glowMireJade, 1.0, MAT_GLOW);
  }

  // Rear (-Z) oak reinforcing battens & forged-iron forearm grip bar + brace strap
  g.box(cx - 22, 46, cz - 5, cx + 20, 51, cz - 3, M.darkIron, 1);
  g.box(cx - 22, 92, cz - 5, cx + 18, 97, cz - 3, M.darkIron, 1);
  strand(g, [[cx - 10, 50, cz - 4], [cx - 10, 68, cz - 10], [cx - 10, 92, cz - 4]], M.darkIron, 1.5, 1);
  strand(g, [[cx + 10, 50, cz - 4], [cx + 10, 68, cz - 9], [cx + 10, 92, cz - 4]], M.leatherBrown, 1.4, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 5. c6_mhg_wep_prism_beetle_lance (Prism Beetle Horn Lance)
function buildPrismBeetleLance(id, ctx) {
  const g = grid(52, 218, 52, 0.0085);
  const cx = 26;
  const cz = 26;

  // Faceted counterweight butt-spike + chitin-wrapped rear lance grip (y = 0..52)
  stampAxisProfile(g, cx, cz, [[0, 1.4], [8, 4.8], [15, 3.2]], M.forgedSteel);
  stampCordGrip(g, cx, cz, 15, 50, 3.2, 3.2, M.beetleDeepIndigo, M.silverAlloy, M.silverAlloy);

  // Domed iridescent beetle-elytra vamplate hand-shield (y = 50..78) with split wing-case seam
  for (let y = 50; y <= 78; y += 1) {
    const t = (y - 50) / 28;
    const r = 5.5 + Math.sin(t * Math.PI * 0.78) * 13.5;
    const ir = Math.ceil(r) + 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Hollow underside bell pocket while keeping thick solid inner collar around shaft
        if (y < 68 && d > 5.0 && d < r - 2.4) continue;
        const isSeam = Math.abs(dx) <= 1 && dz > 4;
        const isRim = y <= 52 || Math.abs(d - r) < 1.2;
        const mat = isSeam ? M.glowPrismCyan : isRim ? M.silverAlloy : (y + dx) % 7 < 3 ? M.beetleRoyalViolet : M.beetleDeepIndigo;
        setV(g, cx + dx, y, cz + dz, mat, isSeam ? MAT_GLOW : 1);
      }
    }
  }

  // Four-ribbed prismatic cephalic horn lance spire (y = 76..213) + twin helical iridescent crystal flutes
  for (let y = 76; y <= 213; y += 1) {
    const t = (y - 76) / 137;
    const r = Math.max(0.9, (1 - Math.pow(t, 0.88)) * 9.5 + 0.8);
    const ir = Math.ceil(r) + 1;
    const twist = t * Math.PI * 6.5;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        // Diamond/four-rib cross-section rotated slowly along the horn
        const rx = dx * Math.cos(twist * 0.25) - dz * Math.sin(twist * 0.25);
        const rz = dx * Math.sin(twist * 0.25) + dz * Math.cos(twist * 0.25);
        const norm = (Math.abs(rx) + Math.abs(rz)) * 0.76;
        if (norm > r) continue;
        const isRib = Math.abs(rx) < 1.15 || Math.abs(rz) < 1.15;
        const mat = t > 0.86 ? M.glowPrismCyan : isRib ? M.silverAlloy : M.beetleRoyalViolet;
        setV(g, cx + dx, y, cz + dz, mat, t > 0.86 ? MAT_GLOW : 1);
      }
    }
    // Twin helical cyan & violet prism ridges spiraling around the lance spire
    for (const s of [0, Math.PI]) {
      const hx = cx + Math.cos(twist + s) * (r + 0.6);
      const hz = cz + Math.sin(twist + s) * (r + 0.6);
      const gMat = s === 0 ? M.glowPrismCyan : M.glowPrismViolet;
      setV(g, hx, y, hz, gMat, MAT_GLOW);
      setV(g, (hx + cx) * 0.5, y, (hz + cz) * 0.5, gMat, MAT_GLOW);
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 6. c6_mhg_wep_strigibear_talon_twinblades (Shadow-Talon Hooked Twin Blades - 100% 6-connected!)
function buildStrigibearTalonTwinblades(id, ctx) {
  const g = grid(82, 138, 28, 0.0065);
  const cz = 14;

  // Sculpt matched left (-1) and right (+1) hooked raptor-talon blades + solid crossed hunter baldric harness
  for (const side of [-1, 1]) {
    const baseX = 41 + side * 14;
    const zOff = cz + side * 2;

    // Dusk-plum feather-tuft pommel + sound-absorbing charcoal-velvet cord grip (y = 0..34)
    stampAxisProfile(g, baseX, zOff, [[0, 1.8], [5, 4.4], [10, 2.8]], M.raptorSlatePlume);
    stampCordGrip(g, baseX, zOff, 10, 34, 2.7, 2.5, M.raptorNightVelvet, M.silverAlloy, M.darkIron);

    // Raptor-talon knuckle guard sweeping around outer hand (y = 33..41)
    strand(
      g,
      [
        [baseX - side * 4, 35, zOff],
        [baseX + side * 10, 36, zOff],
        [baseX + side * 14, 26, zOff],
        [baseX + side * 9, 12, zOff],
      ],
      M.ivoryBone,
      1.3,
      1
    );

    // Sweeping inward-hooked raptor fore-talon sickle blade (y = 36..132)
    for (let y = 36; y <= 132; y += 1) {
      const t = (y - 36) / 96;
      // Curves outward slightly at belly, then hooks sharply inward toward center at predator talon tip
      const curve = Math.sin(t * Math.PI * 0.82) * 9 - Math.pow(Math.max(0, t - 0.55) / 0.45, 1.8) * 18;
      const bx = Math.round(baseX + side * curve);
      const w = y > 114 ? Math.max(1, Math.ceil((133 - y) * 0.34)) : 6;
      for (let d = -w; d <= w; d += 1) {
        // Inner concave edge (-side) is quenched steel & moon-glow; outer convex spine (+side) is ivory talon bone & slate plume
        const towardsOuter = d * side;
        const thick = towardsOuter < -w + 2 ? 0 : 1;
        const isGlowFuller = Math.abs(d) <= 0 && y > 44 && y < 118 && y % 2 === 0;
        if (isGlowFuller) {
          g.box(bx + d, y, zOff - 1, bx + d, y, zOff + 1, M.glowMoonSilver, MAT_GLOW);
        } else {
          const mat =
            towardsOuter < -w + 2
              ? M.brightEdge
              : towardsOuter > w - 3
                ? M.ivoryBone
                : M.raptorSlatePlume;
          g.box(bx + d, y, zOff - thick, bx + d, y, zOff + thick, mat, 1);
        }
      }
      // Outer feather-barb serrations along middle dorsal spine
      if (y >= 48 && y <= 96 && (y - 48) % 12 === 0) {
        strand(g, [[bx + side * w, y, zOff], [bx + side * (w + 4), y - 5, zOff]], M.raptorSlatePlume, 0.9, 1);
      }
    }
  }

  // Crossed leather-and-iron twin-scabbard rack clasp & twilight-crystal buckle locking both blades into 1 component
  strand(g, [[27, 35, cz - 2], [41, 37, cz], [55, 35, cz + 2]], M.leatherBrown, 1.5, 1);
  strand(g, [[24, 56, cz - 2], [41, 64, cz], [58, 72, cz + 2]], M.leatherBrown, 1.4, 1);
  strand(g, [[24, 72, cz - 2], [41, 64, cz], [58, 56, cz + 2]], M.leatherBrown, 1.4, 1);
  g.ellipsoid(41, 64, cz, 5.2, 5.2, 3.8, M.darkIron, 1);
  g.ellipsoid(41, 64, cz, 3.2, 3.2, 4.4, M.glowPrismViolet, MAT_GLOW);
  // Hooked talon tips also overlap cleanly at upper crossover (y = 126..131)
  strand(g, [[37, 127, cz - 2], [41, 129, cz], [45, 127, cz + 2]], M.brightEdge, 1.0, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 7. c6_mhg_wep_thundermane_greatsword (Thundermane Lion Fang Greatsword)
function buildThundermaneGreatsword(id, ctx) {
  const g = grid(72, 212, 28, 0.0080);
  const cx = 36;
  const cz = 14;

  // Clawed bronze pommel + two-handed indigo leather grip (y = 0..48)
  stampAxisProfile(g, cx, cz, [[0, 2.2], [6, 6.8], [12, 3.8]], M.agedBronze);
  stampCordGrip(g, cx, cz, 12, 48, 3.5, 3.2, M.leatherIndigo, M.paleGold, M.agedBronze);

  // Sculpted roaring bronze-and-ivory Lion-Head crossguard with sweeping golden mane horns (y = 48..64)
  g.ellipsoid(cx, 55, cz, 9.5, 6.8, 7.2, M.agedBronze, 1);
  g.ellipsoid(cx, 57, cz + 6, 5.5, 4.2, 3.0, M.lionGoldMane, 1);
  // Glowing cyan lightning eyes on the lion guard
  setV(g, cx - 3, 58, cz + 8, M.glowThunderCyan, MAT_GLOW);
  setV(g, cx + 3, 58, cz + 8, M.glowThunderCyan, MAT_GLOW);
  setV(g, cx - 3, 58, cz - 8, M.glowThunderCyan, MAT_GLOW);
  setV(g, cx + 3, 58, cz - 8, M.glowThunderCyan, MAT_GLOW);
  for (const s of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx + s * 6, y: 55, z: cz, r: 4.8 },
        { x: cx + s * 18, y: 59, z: cz, r: 3.4 },
        { x: cx + s * 28, y: 68, z: cz, r: 1.4 },
      ],
      { stepsPerSeg: 10, colorFn: (x, y, z, t) => (t > 0.65 ? M.ivoryBone(x, y, z) : M.lionGoldMane(x, y, z)) }
    );
  }

  // Heavy serrated Thundermane broadblade (y = 60..206) with cyan-gold lightning fuller conduit
  for (let y = 60; y <= 206; y += 1) {
    const w = y > 176 ? Math.max(1, Math.ceil((207 - y) * 0.52)) : Math.round(14 + Math.sin(((y - 60) / 116) * Math.PI) * 2);
    for (let dx = -w; dx <= w; dx += 1) {
      const ad = Math.abs(dx);
      const edgeDist = w - ad;
      const halfThick = edgeDist < 2 ? 0 : ad <= 3 ? 2 : 3;
      const isConduit = ad <= 2 && y >= 66 && y <= 184;
      if (isConduit) {
        const zig = Math.round(Math.sin(y * 0.28) * 1.5);
        const arcMat = dx === zig ? M.glowThunderCyan : M.glowThunderGold;
        g.box(cx + dx, y, cz - 2, cx + dx, y, cz + 2, arcMat, MAT_GLOW);
      } else {
        const mat = edgeDist < 2 ? M.paleGold : edgeDist < 5 ? M.forgedSteel : dx < 0 ? M.lionGoldMane : M.darkIron;
        g.box(cx + dx, y, cz - halfThick, cx + dx, y, cz + halfThick, mat, 1);
      }
    }
    // Conductive golden mane-bone dorsal fang serrations along -X blade spine
    if (y >= 72 && y <= 172 && (y - 72) % 14 === 0) {
      g.sculptTaperedSpine(
        [
          { x: cx - w + 1, y, z: cz, r: 2.8 },
          { x: cx - w - 6, y: y + 7, z: cz, r: 1.1 },
        ],
        { stepsPerSeg: 7, colorFn: (x, yy, z) => (yy > y + 4 ? M.glowThunderGold(x, yy, z) : M.lionGoldMane(x, yy, z)) }
      );
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 8. c6_mhg_wep_magmacore_staff (Magmacore Tortoise Furnace Staff)
function buildMagmacoreStaff(id, ctx) {
  const g = grid(54, 196, 54, 0.0080);
  const cx = 27;
  const cz = 27;

  // Osteoderm butt ferrule + basalt-iron furnace shaft with crimson wraps & glowing thermal vents (y = 0..136)
  stampAxisProfile(g, cx, cz, [[0, 1.5], [7, 5.2], [14, 3.4]], M.charredShell);
  stampAxisProfile(g, cx, cz, [[14, 3.2], [54, 3.3]], M.darkIron);
  stampCordGrip(g, cx, cz, 54, 102, 3.4, 3.4, M.leatherCrimson, M.agedBronze, M.agedBronze);
  stampAxisProfile(g, cx, cz, [[102, 3.5], [130, 4.6], [138, 9.5]], M.charredShell);

  // Glowing magma seams vented along upper shaft
  for (let y = 108; y <= 128; y += 2) {
    setV(g, cx + 3, y, cz, M.glowMagmaOrange, MAT_GLOW);
    setV(g, cx - 3, y, cz, M.glowMagmaOrange, MAT_GLOW);
    setV(g, cx, y, cz + 3, M.glowMagmaOrange, MAT_GLOW);
    setV(g, cx, y, cz - 3, M.glowMagmaOrange, MAT_GLOW);
  }

  // Tortoise-carapace furnace brazier bowl (y = 136..148) + incandescent faceted magma-crystal core (y = 152..184)
  g.ellipsoid(cx, 142, cz, 12.5, 5.5, 12.5, M.charredShell, 1);
  g.ellipsoid(cx, 145, cz, 9.0, 3.5, 9.0, M.glowMagmaOrange, MAT_GLOW);

  // Suspended molten furnace crystal heart clamped firmly by 4 charred tortoise talons (100% 6-connected!)
  g.ellipsoid(
    cx,
    167,
    cz,
    9.5,
    14.5,
    9.5,
    (x, y, z, dx, dy) => (dx * dx + dy * dy < 0.32 ? M.glowMagmaGold(x, y, z) : M.glowMagmaOrange(x, y, z)),
    MAT_GLOW
  );
  // Central magma column Rising from brazier into crystal core + 4 heavy tortoise talons clasping around it
  strand(g, [[cx, 144, cz], [cx, 156, cz]], M.glowMagmaOrange, 2.4, MAT_GLOW);
  for (let c = 0; c < 4; c += 1) {
    const ang = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    g.sculptTaperedSpine(
      [
        { x: cx + ux * 10, y: 142, z: cz + uz * 10, r: 3.8 },
        { x: cx + ux * 16, y: 158, z: cz + uz * 16, r: 3.0 },
        { x: cx + ux * 13, y: 176, z: cz + uz * 13, r: 2.2 },
        { x: cx + ux * 5, y: 188, z: cz + uz * 5, r: 1.3 },
      ],
      { stepsPerSeg: 10, colorFn: (x, y, z, t) => (t > 0.72 ? M.agedBone(x, y, z) : M.charredShell(x, y, z)) }
    );
    // Clamping claw spur biting directly into the glowing magma core
    strand(g, [[cx + ux * 14, 168, cz + uz * 14], [cx + ux * 8, 167, cz + uz * 8]], M.agedBone, 1.3, 1);
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 9. c6_mhg_wep_sand_scorpion_lance (Thorn Sand-Scorpion Stinger Lance)
function buildSandScorpionLance(id, ctx) {
  const g = grid(52, 216, 52, 0.0085);
  const cx = 26;
  const cz = 26;

  // Chitinous tail-rattle butt spike + desert-hide rear grip (y = 0..52)
  stampAxisProfile(g, cx, cz, [[0, 1.4], [8, 4.8], [15, 3.2]], M.scorpionUmber);
  stampCordGrip(g, cx, cz, 15, 50, 3.2, 3.2, M.leatherBrown, M.agedBone, M.agedBronze);

  // Segmented scorpion-carapace vamplate guard flanked by twin chitin pincer hooks (y = 50..76)
  stampAxisProfile(g, cx, cz, [[50, 5.0], [58, 15.5], [68, 12.5], [76, 8.5]], M.scorpionOchre);
  for (const s of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx + s * 13, y: 60, z: cz, r: 3.2 },
        { x: cx + s * 20, y: 70, z: cz + 3, r: 2.2 },
        { x: cx + s * 16, y: 82, z: cz + 5, r: 1.1 },
      ],
      { stepsPerSeg: 8, colorFn: (x, y, z) => M.agedBone(x, y, z) }
    );
  }

  // Five telescoping armored scorpion metasoma tail segments + backward barbs + curved hollow venom stinger
  const segHeights = [76, 98, 120, 142, 164, 182];
  for (let k = 0; k < segHeights.length - 1; k += 1) {
    const y0 = segHeights[k];
    const y1 = segHeights[k + 1];
    const r0 = 8.2 - k * 1.15;
    const r1 = 6.8 - k * 1.05;
    stampAxisProfile(g, cx, cz, [[y0, r0 * 0.86], [y0 + 3, r0], [y1 - 2, r1], [y1, r1 * 0.84]], k % 2 === 0 ? M.scorpionOchre : M.scorpionUmber);
    // Glowing green venom duct grooves on +Z and -Z faces + backward bone barbs on +X and -X
    for (let y = y0 + 3; y <= y1 - 3; y += 1) {
      const rMid = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
      setV(g, cx, y, cz + Math.round(rMid), M.glowVenomLime, MAT_GLOW);
      setV(g, cx, y, cz - Math.round(rMid), M.glowVenomLime, MAT_GLOW);
    }
    for (const s of [-1, 1]) {
      g.sculptTaperedSpine(
        [
          { x: cx + s * (r1 - 1), y: y1 - 3, z: cz, r: 2.0 },
          { x: cx + s * (r1 + 5), y: y1 - 10, z: cz, r: 0.9 },
        ],
        { stepsPerSeg: 6, colorFn: (x, y, z) => M.ivoryBone(x, y, z) }
      );
    }
  }

  // Wicked curved hollow scorpion venom-stinger apex (y = 180..212)
  g.sculptTaperedSpine(
    [
      { x: cx, y: 180, z: cz, r: 4.4 },
      { x: cx + 3, y: 194, z: cz, r: 2.8 },
      { x: cx - 1, y: 211, z: cz, r: 0.9 },
    ],
    {
      stepsPerSeg: 12,
      matKey: MAT_GLOW,
      colorFn: (x, y, z, t) => (t > 0.45 ? M.glowVenomLime(x, y, z) : M.forgedSteel(x, y, z)),
    }
  );

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 10. c6_mhg_wep_mist_mantis_twinblades (Mist-Scythe Mantis Foreleg Twin Blades - 100% 6-connected!)
function buildMistMantisTwinblades(id, ctx) {
  const g = grid(84, 136, 28, 0.0065);
  const cz = 14;

  for (const side of [-1, 1]) {
    const baseX = 42 + side * 15;
    const zOff = cz + side * 2;

    // Chitin elbow-spur pommel + dark swamp-hide grip (y = 0..34)
    stampAxisProfile(g, baseX, zOff, [[0, 1.6], [5, 4.2], [10, 2.6]], M.mantisDeepChitin);
    stampCordGrip(g, baseX, zOff, 10, 33, 2.6, 2.4, M.mantisDeepChitin, M.ivoryBone, M.silverAlloy);

    // Sharp outer mantis-elbow chitin guard spine (y = 32..46)
    g.sculptTaperedSpine(
      [
        { x: baseX, y: 34, z: zOff, r: 3.2 },
        { x: baseX + side * 12, y: 42, z: zOff, r: 1.1 },
      ],
      { stepsPerSeg: 8, colorFn: (x, y, z) => M.mantisJadeChitin(x, y, z) }
    );

    // Sweeping mantis raptorial foreleg scythe blade (y = 34..130) with translucent wing-fin & inner saw teeth
    for (let y = 34; y <= 130; y += 1) {
      const t = (y - 34) / 96;
      const arch = Math.sin(t * Math.PI * 0.76) * 10 - Math.pow(Math.max(0, t - 0.48) / 0.52, 1.65) * 21;
      const bx = Math.round(baseX + side * arch);
      const w = y > 112 ? Math.max(1, Math.ceil((131 - y) * 0.34)) : 6;
      for (let d = -w; d <= w; d += 1) {
        const towardsOuter = d * side;
        const isWingMembrane = towardsOuter >= w - 2 && y > 44 && y < 110;
        const isInnerRazor = towardsOuter <= -w + 1;
        if (isWingMembrane) {
          setV(g, bx + d, y, zOff, M.glowGaleAqua, MAT_GLOW);
        } else {
          const thick = isInnerRazor ? 0 : 1;
          const mat = isInnerRazor ? M.brightEdge : towardsOuter > 0 ? M.mantisJadeChitin : M.mantisDeepChitin;
          g.box(bx + d, y, zOff - thick, bx + d, y, zOff + thick, mat, 1);
        }
      }
      // Ivory raptorial saw-teeth jutting inward along the concave reaping edge
      if (y >= 46 && y <= 112 && (y - 46) % 7 === 0) {
        g.box(bx - side * (w + 2), y, zOff, bx - side * w, y + 1, zOff, M.ivoryBone, 1);
      }
    }
  }

  // Sculpted mantis-thorax twin-rack & bronze vine-shackle locking both scythes solidly together
  strand(g, [[27, 33, cz - 2], [42, 35, cz], [57, 33, cz + 2]], M.silverAlloy, 1.5, 1);
  strand(g, [[24, 64, cz - 2], [42, 68, cz], [60, 64, cz + 2]], M.mantisDeepChitin, 1.6, 1);
  g.ellipsoid(42, 68, cz, 5.5, 4.5, 3.8, M.mantisJadeChitin, 1);
  g.ellipsoid(42, 68, cz, 3.0, 2.8, 4.4, M.glowGaleAqua, MAT_GLOW);
  strand(g, [[37, 124, cz - 2], [42, 127, cz], [47, 124, cz + 2]], M.brightEdge, 1.0, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 11. c6_mhg_wep_gale_hawk_bow (Galecrest Hawk Pinion Composite Bow - continuous string & nocked arrow!)
function buildGaleHawkBow(id, ctx) {
  const g = grid(64, 192, 26, 0.0075);
  const cz = 13;

  // Double-recurve bamboo-and-pinion-bone bow stave (y = 0..187)
  const nockLow = [34, 4, cz];
  const nockHigh = [34, 184, cz];
  const limbPts = [];
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const y = 2 + t * 184;
    // Double-recurve profile: forward belly curve on upper/lower limbs, set-back riser at center, reflex tips
    const u = (t - 0.5) * 2; // -1..1
    const absU = Math.abs(u);
    let x;
    if (absU < 0.18) {
      x = 24 - (0.18 - absU) * 14;
    } else if (absU < 0.82) {
      x = 24 - Math.sin(((absU - 0.18) / 0.64) * Math.PI) * 11;
    } else {
      x = 24 + ((absU - 0.82) / 0.18) * 11;
    }
    limbPts.push({
      x,
      y,
      z: cz,
      rx: absU < 0.16 ? 3.2 : Math.max(1.5, 3.0 - absU * 1.3),
      ry: 2.2,
      rz: absU < 0.16 ? 3.4 : Math.max(1.5, 3.2 - absU * 1.3),
    });
  }
  g.sculptTaperedSpine(limbPts, {
    stepsPerSeg: 4,
    colorFn: (x, y, z, t) => {
      if (Math.abs(t - 0.5) < 0.09) return M.leatherBrown(x, y, z);
      return (Math.floor(y / 6) % 2 === 0) ? M.hawkTealPinion(x, y, z) : M.ivoryBone(x, y, z);
    },
  });

  // Sculpted bronze hawk-talon arrow rest & glowing gale-crystal core at riser (y = 88..102)
  g.ellipsoid(22, 94, cz, 4.5, 6.5, 4.6, M.agedBronze, 1);
  g.ellipsoid(20, 94, cz, 3.0, 4.0, 5.2, M.glowGaleAqua, MAT_GLOW);

  // Sweeping layered cyan & ivory primary flight-feather pinion vanes flaring from both upper and lower limbs
  for (const dir of [-1, 1]) {
    for (let f = 0; f < 5; f += 1) {
      const yBase = 94 + dir * (22 + f * 12);
      const len = 14 + (4 - f) * 2;
      g.sculptTaperedSpine(
        [
          { x: 16, y: yBase, z: cz, r: 2.2 },
          { x: 8, y: yBase + dir * len, z: cz + (f % 2 === 0 ? 1 : -1), r: 0.9 },
        ],
        {
          stepsPerSeg: 8,
          matKey: f === 2 ? MAT_GLOW : 1,
          colorFn: (x, y, z, t) => (f === 2 ? M.glowGaleAqua(x, y, z) : t > 0.6 ? M.ivoryBone(x, y, z) : M.hawkTealPinion(x, y, z)),
        }
      );
    }
  }

  // Continuous supercovered bowstring drawn lightly to nock point + nocked gale-fletched arrow locking riser to string!
  const drawNock = [48, 94, cz];
  strand(g, [nockLow, drawNock, nockHigh], M.ivoryBone, 0.95, 1);
  // Nocked arrow shaft from string nock [48, 94] through bronze talon rest [22, 94] to barbed cyan crystal broadhead [5, 94]
  strand(g, [drawNock, [9, 94, cz]], M.agedBone, 1.0, 1);
  g.sculptTaperedSpine(
    [{ x: 11, y: 94, z: cz, r: 2.8 }, { x: 4, y: 94, z: cz, r: 0.9 }],
    { stepsPerSeg: 6, matKey: MAT_GLOW, colorFn: (x, y, z) => M.glowGaleAqua(x, y, z) }
  );
  // Teal feather arrow fletching near string nock
  g.box(42, 91, cz, 47, 97, cz, M.hawkTealPinion, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 12. c6_mhg_wep_obsidian_boar_warhammer (Obsidian Boar Tusk Warhammer)
function buildObsidianBoarWarhammer(id, ctx) {
  const g = grid(76, 150, 48, 0.0080);
  const cx = 36;
  const cz = 24;

  // Iron-hooped hoof-bone pommel + dark crimson sinew-wrapped haft + cast-iron boar-skull collar (y = 0..102)
  stampAxisProfile(g, cx, cz, [[0, 2.0], [6, 6.0], [12, 3.6]], M.darkIron);
  stampCordGrip(g, cx, cz, 12, 68, 3.2, 3.2, M.leatherCrimson, M.agedBone, M.darkIron);
  stampAxisProfile(g, cx, cz, [[68, 3.4], [96, 4.4], [102, 7.0]], M.darkIron);

  // Faceted volcanic-glass obsidian & cast-iron maul head (y = 98..136, x = 14..60, z = 13..35)
  for (let y = 98; y <= 136; y += 1) {
    const yn = (y - 117) / 19;
    const fade = Math.max(0.5, 1 - yn * yn * 0.36);
    const x0 = Math.round(cx - 21 * fade);
    const x1 = Math.round(cx + 23 * fade);
    const zh = Math.round(11 * fade);
    for (let x = x0; x <= x1; x += 1) {
      for (let z = cz - zh; z <= cz + zh; z += 1) {
        const conchoidal = ((Math.floor(x / 4) * 5 + Math.floor(y / 4) * 7 + Math.floor(z / 4) * 3) % 6);
        const isEdge = (x === x0 || x === x1) && (Math.abs(z - cz) >= zh - 2 || Math.abs(y - 117) >= 15);
        if (isEdge) {
          setV(g, x, y, z, M.glowPrismViolet, MAT_GLOW);
        } else if (conchoidal === 0 && y > 103 && y < 131) {
          setV(g, x, y, z, M.glowCrimsonCore, MAT_GLOW);
        } else {
          setV(g, x, y, z, conchoidal < 3 ? M.obsidianGlass : M.obsidianViolet, 1);
        }
      }
    }
  }
  // Iron saddle bands strapping the obsidian block
  g.box(cx - 5, 96, cz - 12, cx + 5, 138, cz + 12, M.darkIron, 1);

  // Pair of massive curved Obsidian Boar tusks wrapping both +-Z flanks and jutting forward past the +X face!
  for (const sideZ of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx - 12, y: 112, z: cz + sideZ * 10, r: 4.8 },
        { x: cx + 6, y: 110, z: cz + sideZ * 16, r: 4.2 },
        { x: cx + 24, y: 116, z: cz + sideZ * 13, r: 3.1 },
        { x: cx + 34, y: 128, z: cz + sideZ * 7, r: 1.3 },
      ],
      {
        stepsPerSeg: 10,
        colorFn: (x, y, z, t) => (t > 0.55 ? M.obsidianGlass(x, y, z) : M.ivoryBone(x, y, z)),
      }
    );
  }
  // Dorsal boar-bristle iron ridge crest at top (y = 136..147)
  g.sculptTaperedSpine(
    [{ x: cx + 4, y: 136, z: cz, r: 4.5 }, { x: cx - 10, y: 146, z: cz, r: 1.5 }],
    { stepsPerSeg: 8, colorFn: (x, y, z) => M.leatherCrimson(x, y, z) }
  );

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 13. c6_mhg_wep_silversilk_spider_bow (Silversilk Spider Chitin Hunting Bow - continuous glowing silk string!)
function buildSilversilkSpiderBow(id, ctx) {
  const g = grid(64, 192, 26, 0.0075);
  const cz = 13;

  // Segmented arachnid leg-chitin double-recurve limbs (y = 0..187)
  const nockLow = [35, 4, cz];
  const nockHigh = [35, 184, cz];
  const pts = [];
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const y = 2 + t * 184;
    const u = (t - 0.5) * 2;
    const absU = Math.abs(u);
    let x;
    if (absU < 0.16) {
      x = 23;
    } else if (absU < 0.80) {
      x = 23 - Math.sin(((absU - 0.16) / 0.64) * Math.PI) * 12;
    } else {
      x = 23 + ((absU - 0.80) / 0.20) * 13;
    }
    pts.push({
      x,
      y,
      z: cz,
      rx: absU < 0.16 ? 3.8 : Math.max(1.5, 3.2 - absU * 1.4),
      ry: 2.2,
      rz: absU < 0.16 ? 4.0 : Math.max(1.5, 3.3 - absU * 1.4),
    });
  }
  g.sculptTaperedSpine(pts, {
    stepsPerSeg: 4,
    colorFn: (x, y, z, t) => {
      if (Math.abs(t - 0.5) < 0.1) return M.spiderPlumHide(x, y, z);
      return (Math.floor(y / 11) % 2 === 0) ? M.spiderDarkChitin(x, y, z) : M.silverAlloy(x, y, z);
    },
  });

  // Spider cephalothorax riser with 6 glowing amethyst compound ocelli eyes & twin chelicera fang arrow-rests
  g.ellipsoid(22, 94, cz, 5.2, 9.0, 5.2, M.spiderDarkChitin, 1);
  for (const dy of [-5, 0, 5]) {
    setV(g, 19, 94 + dy, cz + 5, M.glowPrismViolet, MAT_GLOW);
    setV(g, 19, 94 + dy, cz - 5, M.glowPrismViolet, MAT_GLOW);
  }
  // Sharp arachnid leg-joint thorns along outer -X bow belly
  for (const sy of [34, 56, 132, 154]) {
    const dir = sy < 94 ? -1 : 1;
    strand(g, [[12, sy, cz], [6, sy + dir * 7, cz]], M.ivoryBone, 1.0, 1);
  }

  // Luminous 10-strand silver-silk bowstring + corner web-filigree gussets + nocked silver-silk arrow!
  const drawNock = [49, 94, cz];
  strand(g, [nockLow, drawNock, nockHigh], M.glowMoonSilver, 0.95, MAT_GLOW);
  // Delicate silver-silk web gusset strands near upper and lower recurve tips
  strand(g, [[26, 166, cz], [36, 164, cz]], M.silverAlloy, 0, 1);
  strand(g, [[26, 22, cz], [36, 24, cz]], M.silverAlloy, 0, 1);

  // Nocked silver-silk arrow locking string [49, 94] through chelicera rest [22, 94] to silver-crystal point [5, 94]
  strand(g, [drawNock, [10, 94, cz]], M.silverAlloy, 1.0, 1);
  g.sculptTaperedSpine(
    [{ x: 11, y: 94, z: cz, r: 2.6 }, { x: 4, y: 94, z: cz, r: 0.9 }],
    { stepsPerSeg: 6, matKey: MAT_GLOW, colorFn: (x, y, z) => M.glowMoonSilver(x, y, z) }
  );
  g.box(43, 91, cz, 48, 97, cz, M.spiderPlumHide, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 14. c6_mhg_shd_mossback_bear_greatshield (Mossback Bear Boulder Greatshield)
function buildMossbackBearGreatshield(id, ctx) {
  const g = grid(78, 140, 36, 0.0080);
  const cx = 39;
  const cz = 18;

  // Convex boulder-bone & thick bear-hide fortress shield body (y = 7..134)
  for (let y = 7; y <= 132; y += 1) {
    const yn = (y - 70) / 64;
    const halfW = Math.round(30 * Math.sqrt(Math.max(0.22, 1 - yn * yn * 0.65)));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const u = dx / Math.max(1, halfW);
      const bulge = Math.round((1 - u * u) * 6);
      const zFront = cz + bulge;
      // Bear-hide & timber rear liner (-Z) + granite boulder-bone plate (+Z)
      g.box(cx + dx, y, zFront - 4, cx + dx, y, zFront - 3, M.leatherBrown, 1);
      const isMossCrown = y >= 104 + Math.round(Math.sin(dx * 0.25) * 5);
      const rockMat = isMossCrown ? M.forestMoss : Math.abs(dx) >= halfW - 3 ? M.basaltDeep : M.boulderGranite;
      g.box(cx + dx, y, zFront - 2, cx + dx, y, zFront, rockMat, 1);
      if (isMossCrown && (dx + y) % 5 === 0) {
        setV(g, cx + dx, y, zFront + 1, M.glowVenomLime, MAT_GLOW);
      }
    }
  }

  // Four forged-iron bear-claw ground-anchoring talons at y = 0..10
  for (const kx of [cx - 18, cx - 6, cx + 6, cx + 18]) {
    g.sculptTaperedSpine(
      [{ x: kx, y: 11, z: cz + 3, r: 3.4 }, { x: kx, y: 0, z: cz + 5, r: 1.6 }],
      { stepsPerSeg: 7, colorFn: (x, y, z) => M.darkIron(x, y, z) }
    );
  }

  // Raised granite & bone Giant Bear-Paw emblem relief on the shield front (+Z): palm pad + 4 clawed toe pads
  g.ellipsoid(cx, 58, cz + 7, 11, 9, 2.8, M.ivoryBone, 1);
  for (const [tx, ty] of [
    [cx - 13, 76],
    [cx - 5, 83],
    [cx + 5, 83],
    [cx + 13, 76],
  ]) {
    g.ellipsoid(tx, ty, cz + 7, 4.2, 5.2, 2.5, M.ivoryBone, 1);
    strand(g, [[tx, ty + 4, cz + 8], [tx, ty + 11, cz + 7]], M.darkIron, 1.1, 1);
  }

  // Thick mossy boulder hood & glowing emerald spore cushions along upper shoulder crest (y = 118..136)
  for (const [mx, my, rx, ry] of [
    [cx - 14, 124, 11, 7],
    [cx + 2, 128, 13, 8],
    [cx + 16, 123, 10, 7],
  ]) {
    g.ellipsoid(mx, my, cz + 4, rx, ry, 5.5, M.forestMoss, 1);
    g.ellipsoid(mx, my + 3, cz + 6, rx * 0.45, 2.5, 2.5, M.glowVenomLime, MAT_GLOW);
  }

  // Rear (-Z) timber cross-braces & iron grip handles
  g.box(cx - 22, 46, cz - 5, cx + 22, 51, cz - 3, M.oakTimber, 1);
  g.box(cx - 22, 90, cz - 5, cx + 22, 95, cz - 3, M.oakTimber, 1);
  strand(g, [[cx - 9, 49, cz - 4], [cx - 9, 68, cz - 10], [cx - 9, 91, cz - 4]], M.darkIron, 1.5, 1);
  strand(g, [[cx + 9, 49, cz - 4], [cx + 9, 68, cz - 9], [cx + 9, 91, cz - 4]], M.leatherBrown, 1.4, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 15. c6_mhg_wep_venomcrest_katana (Venomcrest Salamander Fin Tachi)
function buildVenomcrestKatana(id, ctx) {
  const g = grid(52, 188, 26, 0.0075);
  const cx = 24;
  const cz = 13;

  // Venom-fang pommel + plum salamander-skin wrapped tsuka hilt (y = 0..42)
  stampAxisProfile(g, cx, cz, [[0, 1.7], [4, 4.2], [8, 2.8]], M.ivoryBone);
  for (let y = 8; y <= 42; y += 1) {
    g.box(cx - 2, y, cz - 2, cx + 2, y, cz + 2, M.salamanderDeep, 1);
    if ((y + 2) % 5 < 3) {
      g.box(cx - 3, y, cz - 2, cx + 3, y, cz + 2, M.salamanderViolet, 1);
    }
  }

  // Flared purple-magenta salamander dorsal warning-fin tsuba handguard (y = 42..56)
  g.ellipsoid(cx, 45, cz, 8.5, 2.4, 5.8, M.darkIron, 1);
  for (const [ang, len] of [
    [2.35, 16],
    [2.75, 18],
    [3.15, 14],
  ]) {
    const tx = cx + Math.cos(ang) * len;
    const ty = 45 + Math.sin(ang) * len;
    g.sculptTaperedSpine(
      [{ x: cx - 3, y: 45, z: cz, r: 2.6 }, { x: tx, y: ty, z: cz, r: 1.0 }],
      {
        stepsPerSeg: 8,
        matKey: MAT_GLOW,
        colorFn: (x, y, z, t) => (t > 0.65 ? M.glowVenomLime(x, y, z) : M.glowVenomMagenta(x, y, z)),
      }
    );
  }
  // Webbing between the dorsal warning fin rays
  strand(g, [[cx - 11, 56, cz], [cx - 16, 52, cz], [cx - 16, 45, cz]], M.salamanderViolet, 1.1, 1);

  // Sleek curved obsidian-steel toxin blade (y = 47..183) with magenta venom duct & acid-green micro-veins
  for (let y = 47; y <= 183; y += 1) {
    const t = (y - 47) / 136;
    const sori = Math.pow(t, 1.6) * 11;
    const bx = Math.round(cx + sori);
    const width = y > 165 ? Math.max(1, Math.ceil((184 - y) * 0.35)) : 6;
    for (let dx = -width; dx <= width; dx += 1) {
      const u = (dx + width) / Math.max(1, 2 * width);
      const halfThick = u > 0.76 ? 0 : u > 0.48 ? 1 : 2;
      const isVenomChannel = dx === -width + 2 && y < 168;
      const isAcidEdge = u > 0.76 && y % 6 < 2;
      if (isVenomChannel) {
        g.box(bx + dx, y, cz - 2, bx + dx, y, cz + 2, M.glowVenomMagenta, MAT_GLOW);
      } else if (isAcidEdge) {
        setV(g, bx + dx, y, cz, M.glowVenomLime, MAT_GLOW);
      } else {
        const mat = u > 0.75 ? M.brightEdge : u > 0.35 ? M.darkIron : M.salamanderViolet;
        g.box(bx + dx, y, cz - halfThick, bx + dx, y, cz + halfThick, mat, 1);
      }
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 16. c6_mhg_wep_goldhorn_drill_lance (Goldhorn Sandwyrm Spiral Drill-Lance)
function buildGoldhornDrillLance(id, ctx) {
  const g = grid(54, 218, 54, 0.0085);
  const cx = 27;
  const cz = 27;

  // Stepped brass-and-iron counterweight pommel + oiled leather rear grip (y = 0..52)
  stampAxisProfile(g, cx, cz, [[0, 1.6], [7, 5.5], [14, 3.6]], M.agedBronze);
  stampCordGrip(g, cx, cz, 14, 50, 3.4, 3.4, M.leatherBrown, M.paleGold, M.burnishedGold);

  // Heavy riveted bronze-and-sandwyrm-scale buckler vamplate guard (y = 50..76)
  for (let y = 50; y <= 76; y += 1) {
    const t = (y - 50) / 26;
    const r = 6.0 + Math.sin(t * Math.PI * 0.82) * 14.5;
    const ir = Math.ceil(r) + 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const octDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (octDist > r) continue;
        if (y < 66 && octDist > 5.2 && octDist < r - 2.4) continue;
        const isVent = y >= 58 && y <= 64 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && octDist > 7;
        const mat = isVent ? M.glowMagmaGold : Math.abs(octDist - r) < 1.3 ? M.burnishedGold : M.sandwyrmBronzeHorn;
        setV(g, cx + dx, y, cz + dz, mat, isVent ? MAT_GLOW : 1);
      }
    }
  }

  // Double-helix golden sandwyrm auger drill spire (y = 75..213)
  for (let y = 75; y <= 213; y += 1) {
    const t = (y - 75) / 138;
    const baseR = Math.max(0.9, (1 - Math.pow(t, 0.9)) * 10.5 + 0.8);
    const twist = t * Math.PI * 9.0; // 4.5 full helical revolutions
    const ir = Math.ceil(baseR + 2.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > baseR + 1.8) continue;
        const ang = Math.atan2(dz, dx);
        // Double-start auger flute modulation: 2 opposite spiral ridges + 2 deep valleys
        const flute = Math.cos(2 * (ang - twist));
        const localR = baseR + flute * (1.8 * (1 - t * 0.7));
        if (d > localR) continue;
        const isCrest = d > localR - 1.15 && flute > 0.45;
        const isGlowGroove = d > localR - 1.1 && flute < -0.55 && y < 196;
        if (isGlowGroove) {
          setV(g, cx + dx, y, cz + dz, M.glowThunderGold, MAT_GLOW);
        } else {
          const mat = t > 0.88 ? M.paleGold : isCrest ? M.burnishedGold : flute > 0 ? M.sandwyrmGoldHorn : M.sandwyrmBronzeHorn;
          setV(g, cx + dx, y, cz + dz, mat, 1);
        }
      }
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 1 MONSTER-FORGED V3 REGISTRY & UPGRADER (15 Upgraded + 1 Golden Exemplar)
 * ========================================================================== */

export const PART1_MONSTER_FORGED_V3_SPECS = Object.freeze({
  c6_mhg_wep_cragback_warhammer: {
    vs: 0.0080,
    build: buildCragbackWarhammer,
    span: [58, 149, 31],
  },
  c6_mhg_wep_redscale_katana: {
    vs: 0.0075,
    build: buildRedscaleKatana,
    span: [32, 184, 13],
  },
  c6_mhg_shd_mire_crab_greatshield: {
    vs: 0.0080,
    build: buildMireCrabGreatshield,
    span: [66, 133, 17],
  },
  c6_mhg_wep_prism_beetle_lance: {
    vs: 0.0085,
    build: buildPrismBeetleLance,
    span: [37, 214, 37],
  },
  c6_mhg_wep_strigibear_talon_twinblades: {
    vs: 0.0065,
    build: buildStrigibearTalonTwinblades,
    span: [67, 133, 13],
  },
  c6_mhg_wep_thundermane_greatsword: {
    vs: 0.0080,
    build: buildThundermaneGreatsword,
    span: [59, 207, 17],
  },
  c6_mhg_wep_magmacore_staff: {
    vs: 0.0080,
    build: buildMagmacoreStaff,
    span: [29, 190, 29],
  },
  c6_mhg_wep_sand_scorpion_lance: {
    vs: 0.0085,
    build: buildSandScorpionLance,
    span: [45, 212, 31],
  },
  c6_mhg_wep_mist_mantis_twinblades: {
    vs: 0.0065,
    build: buildMistMantisTwinblades,
    span: [61, 131, 13],
  },
  c6_mhg_wep_gale_hawk_bow: {
    vs: 0.0075,
    build: buildGaleHawkBow,
    span: [46, 189, 11],
  },
  c6_mhg_wep_obsidian_boar_warhammer: {
    vs: 0.0080,
    build: buildObsidianBoarWarhammer,
    span: [57, 148, 41],
  },
  c6_mhg_wep_silversilk_spider_bow: {
    vs: 0.0075,
    build: buildSilversilkSpiderBow,
    span: [47, 189, 11],
  },
  c6_mhg_shd_mossback_bear_greatshield: {
    vs: 0.0080,
    build: buildMossbackBearGreatshield,
    span: [61, 137, 21],
  },
  c6_mhg_wep_venomcrest_katana: {
    vs: 0.0075,
    build: buildVenomcrestKatana,
    span: [34, 184, 11],
  },
  c6_mhg_wep_goldhorn_drill_lance: {
    vs: 0.0085,
    build: buildGoldhornDrillLance,
    span: [41, 214, 41],
  },
});

export function upgradeMonsterForgedPart1Entry(entry) {
  if (!entry) return entry;
  // GOLDEN EXEMPLAR PROTECTION: never modify or re-wrap c6_mhg_wep_frosthorn_greatsword!
  if (entry.id === GOLDEN_EXEMPLAR_FROSTHORN_ID) return entry;
  const cfg = PART1_MONSTER_FORGED_V3_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
