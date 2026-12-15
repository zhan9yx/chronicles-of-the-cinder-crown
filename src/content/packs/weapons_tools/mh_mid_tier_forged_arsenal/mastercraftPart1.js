/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 13 (Carbon-07):
 * Part 1 / 2 V3 Mastercraft upgrade for the first 16 mid-tier ecological
 * monster-forged weapons, greatshields, dual-blades, shield-maul rig, longbow,
 * and siege arbalest in `pack_c11_mh_mid_tier_forged_arsenal`.
 *
 * Strict hygiene: pure ASCII, zero smooth-primitive tokens, zero external IP terms.
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_GLOW = 'emissive_core';

const M = Object.freeze({
  // Forged steels, irons & bronzes
  darkIron: paint('metal', 0x2c313b),
  forgedSteel: paint('metal', 0x6f7987),
  brightEdge: paint('metal', 0xdde7f2),
  agedBronze: paint('metal', 0xa67a3a),
  burnishedGold: paint('metal', 0xd6a638),
  paleGold: paint('metal', 0xf2dc8c),
  frostSteel: paint('metal', 0x93bdd9),
  obsidianGlass: paint('glaze', 0x1b1a24),
  obsidianPlum: paint('glaze', 0x3b3452),

  // Ecological monster carapaces, bones, tusks, scales, hides & pelages
  boarHideBrown: paint('fur', 0x573e2d),
  boarBristleBlack: paint('fur', 0x241f1c),
  ivoryTusk: paint('plaster', 0xe8dfc9),
  agedBone: paint('timber', 0xc4b69b),
  lizardJungleScale: paint('scale', 0x366e50),
  lizardDeepScale: paint('scale', 0x1f4531),
  toadVioletHide: paint('scale', 0x57386b),
  bearCragStone: paint('ashlar', 0x62665a),
  bearShaggyFur: paint('fur', 0x593d2a),
  forestMoss: paint('thatch', 0x4b8238),
  weaselTealPlume: paint('feather', 0x4c7a7e),
  weaselPaleDown: paint('fur', 0xc2d6d4),
  wolfFrostBone: paint('plaster', 0xe2eef7),
  wolfSilverFur: paint('fur', 0xd8e2ed),
  wolfTundraSlate: paint('ashlar', 0x3b5975),
  armadilloFrostShell: paint('scale', 0x56758c),
  armadilloDeepShell: paint('scale', 0x324657),
  vultureAshPlume: paint('feather', 0x636b78),
  vultureSnowPlume: paint('feather', 0xdfe5ed),
  vultureBlackTalon: paint('glaze', 0x22252b),
  reefCrabCoralRed: paint('scale', 0xc94f30),
  reefCrabDarkRed: paint('scale', 0x78291b),
  sharkPelagicBlue: paint('scale', 0x2c5275),
  sharkDeepNavy: paint('scale', 0x1a3147),
  turtleTealScute: paint('scale', 0x3b7068),
  turtleDeepScute: paint('scale', 0x224742),
  coralPinkSpine: paint('plaster', 0xe67380),
  scorpionAmberChitin: paint('scale', 0xb57d32),
  scorpionDarkChitin: paint('scale', 0x66431a),
  redrockHornCrimson: paint('scale', 0x96402e),
  redrockSandstone: paint('ashlar', 0x6e4738),
  pythonGoldScale: paint('scale', 0xc99c2c),
  pythonDarkScale: paint('scale', 0x6e5118),
  moltenBasaltCrust: paint('ashlar', 0x3d3432),
  moltenCharredRock: paint('ashlar', 0x241f1e),
  salamanderFlameScale: paint('scale', 0x8f362b),
  salamanderAshHide: paint('fur', 0x3d3533),
  ashHardwood: paint('timber', 0x6b4e37),

  // Emissive elemental veins, toxins, frost crystals, lightning & magma cores
  glowAmberResin: paint('glaze', 0xe38b39),
  glowVenomEmerald: paint('glaze', 0x62eb80),
  glowVenomViolet: paint('glaze', 0xa64dff),
  glowWindMint: paint('glaze', 0x8cf2de),
  glowFrostCyan: paint('glaze', 0x7ad8ff),
  glowFrostWhite: paint('glaze', 0xebf8ff),
  glowVoltAqua: paint('glaze', 0x4cf2ff),
  glowCoralRose: paint('glaze', 0xff8f9e),
  glowMagmaOrange: paint('glaze', 0xff6b24),
  glowMagmaGold: paint('glaze', 0xffcc4d),
  glowGarnetCrimson: paint('glaze', 0xd93b65),
});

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

function stampCordGrip(g, cx, cz, y0, y1, rx, rz, wrapA, wrapB, collarMat = M.agedBronze) {
  for (let y = y0; y <= y1; y += 1) {
    g.ellipsoid(cx, y, cz, rx, 0.7, rz, wrapA, 1);
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      if ((y + Math.round(i * 0.75)) % 5 === 0) {
        setV(g, cx + Math.cos(a) * (rx + 0.45), y, cz + Math.sin(a) * (rz + 0.45), wrapB, 1);
      }
    }
  }
  g.ellipsoid(cx, y0, cz, rx + 1.3, 1.4, rz + 1.3, collarMat, 1);
  g.ellipsoid(cx, y1, cz, rx + 1.4, 1.5, rz + 1.4, collarMat, 1);
}

/* ============================================================================
 * 1..16 MID-TIER MONSTER-FORGED V3 WEAPON, SHIELD & ARBALEST SCULPTORS
 * ========================================================================== */

// 1. c11_mhg_woodsplitter_tusk_greatsword (Woodsplitter Tusk Greatsword)
function buildWoodsplitterTuskGreatsword(id, ctx) {
  const g = grid(68, 208, 28, 0.0080);
  const cx = 34;
  const cz = 14;

  // Iron hoof pommel + coarse boar-hide two-handed grip (y = 0..48)
  stampAxisProfile(g, cx, cz, [[0, 2.2], [6, 6.4], [12, 3.6]], M.darkIron);
  stampCordGrip(g, cx, cz, 12, 48, 3.4, 3.2, M.boarHideBrown, M.agedBone, M.agedBronze);

  // Stiff black ironmane bristle tuft & twin curved boar-tusk crossguard (y = 48..64)
  g.ellipsoid(cx, 54, cz, 9.5, 6.2, 6.8, M.boarBristleBlack, 1);
  g.ellipsoid(cx, 55, cz, 5.2, 4.0, 7.6, M.glowAmberResin, MAT_GLOW);
  for (const s of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx + s * 6, y: 53, z: cz, r: 4.5 },
        { x: cx + s * 18, y: 58, z: cz, r: 3.2 },
        { x: cx + s * 25, y: 69, z: cz, r: 1.3 },
      ],
      { stepsPerSeg: 10, colorFn: (x, y, z) => M.ivoryTusk(x, y, z) }
    );
  }

  // Broad saw-backed steel & curved boar-tusk reinforced cleaver greatsword blade (y = 58..202)
  for (let y = 58; y <= 202; y += 1) {
    const w = y > 172 ? Math.max(1, Math.ceil((203 - y) * 0.5)) : 15;
    for (let dx = -w; dx <= w; dx += 1) {
      // +X is honed timber-splitting steel edge; -X is thick ivory tusk & dark-iron spine
      const u = (dx + w) / Math.max(1, 2 * w);
      const halfThick = u > 0.8 ? 0 : Math.abs(dx) <= 2 ? 1 : 3;
      const isResinFuller = Math.abs(dx - 1) <= 1 && y >= 66 && y <= 178 && y % 3 !== 0;
      if (isResinFuller) {
        g.box(cx + dx, y, cz - 1, cx + dx, y, cz + 1, M.glowAmberResin, MAT_GLOW);
      } else {
        const mat =
          u > 0.82
            ? M.brightEdge
            : u > 0.48
              ? M.forgedSteel
              : u > 0.22
                ? M.ivoryTusk
                : M.boarBristleBlack;
        g.box(cx + dx, y, cz - halfThick, cx + dx, y, cz + halfThick, mat, 1);
      }
    }
    // Iron clamping straps across the ivory tusk spine & jagged saw-teeth along -X back
    if (y >= 70 && y <= 170 && (y - 70) % 20 === 0) {
      g.box(cx - w, y - 1, cz - 4, cx + 2, y + 1, cz + 4, M.darkIron, 1);
    }
    if (y >= 68 && y <= 168 && (y - 68) % 10 === 0) {
      g.sculptTaperedSpine(
        [{ x: cx - w + 1, y, z: cz, r: 2.6 }, { x: cx - w - 5, y: y + 6, z: cz, r: 1.0 }],
        { stepsPerSeg: 6, colorFn: (x, yy, z) => M.ivoryTusk(x, yy, z) }
      );
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 2. c11_mhg_crestlizard_venom_katana (Crestlizard Venomthorn Longblade)
function buildCrestlizardVenomKatana(id, ctx) {
  const g = grid(50, 188, 26, 0.0075);
  const cx = 22;
  const cz = 13;

  // Bellow-toad violet hide diamond-wrapped tsuka over pale lime bone (y = 0..42)
  stampAxisProfile(g, cx, cz, [[0, 1.8], [4, 4.2], [8, 2.8]], M.darkIron);
  for (let y = 8; y <= 42; y += 1) {
    g.box(cx - 2, y, cz - 2, cx + 2, y, cz + 2, M.ivoryTusk, 1);
    if (y % 5 < 3) {
      g.box(cx - 3, y, cz - 2, cx + 3, y, cz + 2, M.toadVioletHide, 1);
    }
  }

  // Spotted purple-and-emerald Crestlizard frill tsuba with 3 venom thorns (y = 42..55)
  g.ellipsoid(cx, 45, cz, 9.0, 2.3, 6.0, M.toadVioletHide, 1);
  for (const [ang, len] of [[2.25, 15], [2.65, 17], [3.05, 13]]) {
    g.sculptTaperedSpine(
      [
        { x: cx - 2, y: 45, z: cz, r: 2.5 },
        { x: cx + Math.cos(ang) * len, y: 45 + Math.sin(ang) * len, z: cz, r: 1.0 },
      ],
      {
        stepsPerSeg: 8,
        matKey: MAT_GLOW,
        colorFn: (x, y, z, t) => (t > 0.55 ? M.glowVenomViolet(x, y, z) : M.glowVenomEmerald(x, y, z)),
      }
    );
  }

  // Sori-curved emerald-scale & steel katana blade (y = 47..183) with dorsal venom-thorns & glowing blood-groove
  for (let y = 47; y <= 183; y += 1) {
    const t = (y - 47) / 136;
    const bx = Math.round(cx + Math.pow(t, 1.62) * 11);
    const w = y > 165 ? Math.max(1, Math.ceil((184 - y) * 0.35)) : 6;
    for (let dx = -w; dx <= w; dx += 1) {
      const u = (dx + w) / Math.max(1, 2 * w);
      const halfThick = u > 0.76 ? 0 : u > 0.46 ? 1 : 2;
      const isFuller = dx === 0 && y < 168;
      if (isFuller) {
        g.box(bx + dx, y, cz - 2, bx + dx, y, cz + 2, y % 4 < 2 ? M.glowVenomEmerald : M.glowVenomViolet, MAT_GLOW);
      } else {
        const mat = u > 0.76 ? M.brightEdge : u > 0.4 ? M.forgedSteel : M.lizardJungleScale;
        g.box(bx + dx, y, cz - halfThick, bx + dx, y, cz + halfThick, mat, 1);
      }
    }
    if (y >= 58 && y <= 162 && (y - 58) % 10 === 0) {
      g.sculptTaperedSpine(
        [{ x: bx - w + 1, y, z: cz, r: 2.0 }, { x: bx - w - 4, y: y + 5, z: cz, r: 0.9 }],
        { stepsPerSeg: 6, colorFn: (x, yy, z) => (yy > y + 2 ? M.toadVioletHide(x, yy, z) : M.lizardDeepScale(x, yy, z)) }
      );
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 3. c11_mhg_mossbear_paw_greatmaul (Mossbear Cragpaw Greatmaul)
function buildMossbearPawGreatmaul(id, ctx) {
  const g = grid(76, 152, 48, 0.0080);
  const cx = 37;
  const cz = 24;

  // Bone claw pommel + shaggy bear-fur wrapped ash-wood shaft (y = 0..102)
  stampAxisProfile(g, cx, cz, [[0, 2.2], [6, 6.2], [12, 3.8]], M.agedBone);
  stampCordGrip(g, cx, cz, 12, 70, 3.4, 3.4, M.bearShaggyFur, M.ashHardwood, M.darkIron);
  stampAxisProfile(g, cx, cz, [[70, 3.6], [96, 4.6], [102, 7.2]], M.ashHardwood);

  // Massive Mossbear hardened crag-carapace & mossy boulder maul head (y = 98..142, x = 11..64)
  g.ellipsoid(cx, 120, cz, 24, 20, 15, (x, y, z) =>
    (y > 130 ? M.forestMoss(x, y, z) : M.bearCragStone(x, y, z)), 1);
  // Iron clamping straps binding boulder head to shaft
  g.box(cx - 5, 97, cz - 14, cx + 5, 141, cz + 14, M.darkIron, 1);

  // Front (+X) 3D calcified Bear-Paw Callus Impact Face: giant raised palm pad + 5 protruding iron-bone claws!
  g.ellipsoid(cx + 22, 114, cz, 4.5, 9.5, 9.5, M.ivoryTusk, 1);
  for (const [dy, dz] of [
    [12, -8],
    [15, -3],
    [16, 2],
    [14, 7],
    [7, 10],
  ]) {
    g.ellipsoid(cx + 22, 115 + dy, cz + dz, 3.2, 3.2, 2.8, M.ivoryTusk, 1);
    g.sculptTaperedSpine(
      [
        { x: cx + 23, y: 116 + dy, z: cz + dz, r: 2.1 },
        { x: cx + 29, y: 119 + dy, z: cz + dz, r: 0.9 },
      ],
      { stepsPerSeg: 6, colorFn: (x, y, z) => M.forgedSteel(x, y, z) }
    );
  }

  // Thick forest-moss cushions & glowing emerald spore veins on upper & rear (-X) boulder carapace
  g.ellipsoid(cx - 6, 137, cz, 14, 7.5, 11, M.forestMoss, 1);
  for (const s of [-1, 1]) {
    strand(g, [[cx - 16, 114, cz + s * 11], [cx - 4, 126, cz + s * 14], [cx + 8, 134, cz + s * 10]], M.glowVenomEmerald, 1.1, MAT_GLOW);
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 4. c11_mhg_sicklewind_twintail_blades (Sicklewind Twintail Dual Blades - 100% 6-connected!)
function buildSicklewindTwintailBlades(id, ctx) {
  const g = grid(84, 136, 28, 0.0065);
  const cz = 14;

  for (const side of [-1, 1]) {
    const baseX = 42 + side * 14;
    const zOff = cz + side * 2;

    // Grey-cyan wind-down pommel tassel + steppe-leather grip (y = 0..34)
    stampAxisProfile(g, baseX, zOff, [[0, 1.8], [5, 4.4], [10, 2.6]], M.weaselPaleDown);
    stampCordGrip(g, baseX, zOff, 10, 33, 2.6, 2.4, M.boarHideBrown, M.weaselPaleDown, M.forgedSteel);

    // Sweeping wind-plume guard wing (y = 33..43)
    g.sculptTaperedSpine(
      [{ x: baseX - side * 3, y: 34, z: zOff, r: 2.8 }, { x: baseX + side * 12, y: 41, z: zOff, r: 1.1 }],
      { stepsPerSeg: 8, colorFn: (x, y, z) => M.weaselTealPlume(x, y, z) }
    );

    // Reflexed Sicklewind tail-feather blade (y = 35..131)
    for (let y = 35; y <= 131; y += 1) {
      const t = (y - 35) / 96;
      const curve = Math.sin(t * Math.PI * 0.85) * 9 - Math.pow(Math.max(0, t - 0.52) / 0.48, 1.7) * 19;
      const bx = Math.round(baseX + side * curve);
      const w = y > 113 ? Math.max(1, Math.ceil((132 - y) * 0.34)) : 6;
      for (let d = -w; d <= w; d += 1) {
        const outer = d * side;
        const isWindStream = d === 0 && y > 42 && y < 118;
        if (isWindStream) {
          g.box(bx + d, y, zOff - 1, bx + d, y, zOff + 1, M.glowWindMint, MAT_GLOW);
        } else {
          const thick = outer <= -w + 1 ? 0 : 1;
          const mat = outer <= -w + 1 ? M.brightEdge : outer >= w - 2 ? M.weaselPaleDown : M.weaselTealPlume;
          g.box(bx + d, y, zOff - thick, bx + d, y, zOff + thick, mat, 1);
        }
      }
      if (y >= 48 && y <= 104 && (y - 48) % 11 === 0) {
        strand(g, [[bx + side * w, y, zOff], [bx + side * (w + 4), y + 5, zOff]], M.weaselPaleDown, 0.9, 1);
      }
    }
  }

  // X-crossed steppe-leather twin-scabbard harness & glowing mint wind-buckle locking both blades into 1 component
  strand(g, [[28, 34, cz - 2], [42, 36, cz], [56, 34, cz + 2]], M.boarHideBrown, 1.5, 1);
  strand(g, [[24, 56, cz - 2], [42, 64, cz], [60, 72, cz + 2]], M.boarHideBrown, 1.4, 1);
  strand(g, [[24, 72, cz - 2], [42, 64, cz], [60, 56, cz + 2]], M.boarHideBrown, 1.4, 1);
  g.ellipsoid(42, 64, cz, 5.0, 5.0, 3.8, M.forgedSteel, 1);
  g.ellipsoid(42, 64, cz, 3.0, 3.0, 4.4, M.glowWindMint, MAT_GLOW);
  strand(g, [[38, 125, cz - 2], [42, 128, cz], [46, 125, cz + 2]], M.brightEdge, 1.0, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 5. c11_mhg_icefang_wolfspine_sword (Icefang Wolfspine Hunting Greatsword)
function buildIcefangWolfspineSword(id, ctx) {
  const g = grid(62, 194, 26, 0.0075);
  const cx = 31;
  const cz = 13;

  // Frost-wolf skull-bone pommel + slate-leather knightly grip (y = 0..45)
  stampAxisProfile(g, cx, cz, [[0, 2.0], [6, 5.8], [12, 3.4]], M.wolfFrostBone);
  stampCordGrip(g, cx, cz, 12, 45, 3.2, 3.0, M.wolfTundraSlate, M.wolfSilverFur, M.frostSteel);

  // Silver-white tundra wolf-pelage ruff & symmetrical ice-fang crossguard (y = 45..59)
  g.ellipsoid(cx, 51, cz, 10.5, 5.8, 6.5, M.wolfSilverFur, 1);
  g.ellipsoid(cx, 53, cz, 4.2, 5.0, 7.2, M.glowFrostCyan, MAT_GLOW);
  for (const s of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx + s * 8, y: 51, z: cz, r: 3.8 },
        { x: cx + s * 22, y: 58, z: cz, r: 1.2 },
      ],
      { stepsPerSeg: 9, colorFn: (x, y, z, t) => (t > 0.5 ? M.glowFrostWhite(x, y, z) : M.wolfFrostBone(x, y, z)) }
    );
  }

  // Symmetrical frost-steel knightly blade with articulated central wolf-vertebra spine & twin fang-serrated edges
  for (let y = 56; y <= 188; y += 1) {
    const w = y > 162 ? Math.max(1, Math.ceil((189 - y) * 0.44)) : 11;
    for (let dx = -w; dx <= w; dx += 1) {
      const ad = Math.abs(dx);
      const edge = w - ad;
      const halfThick = edge < 2 ? 0 : ad <= 3 ? 3 : 1;
      const isSpineMarrow = ad <= 1 && y < 172;
      const isVertebraNode = ad <= 3 && y < 168 && (y - 56) % 10 < 4;
      if (isSpineMarrow && !isVertebraNode) {
        g.box(cx + dx, y, cz - 2, cx + dx, y, cz + 2, M.glowFrostCyan, MAT_GLOW);
      } else if (isVertebraNode) {
        g.box(cx + dx, y, cz - 3, cx + dx, y, cz + 3, M.wolfFrostBone, 1);
      } else {
        const mat = edge < 2 ? M.glowFrostWhite : edge < 5 ? M.frostSteel : M.wolfTundraSlate;
        g.box(cx + dx, y, cz - halfThick, cx + dx, y, cz + halfThick, mat, edge < 1 ? MAT_GLOW : 1);
      }
    }
    // Symmetrical wolf-fang serrations jutting along both +-X edges
    if (y >= 66 && y <= 156 && (y - 66) % 15 === 0) {
      for (const s of [-1, 1]) {
        g.sculptTaperedSpine(
          [{ x: cx + s * (w - 1), y, z: cz, r: 2.0 }, { x: cx + s * (w + 3), y: y + 4, z: cz, r: 0.9 }],
          { stepsPerSeg: 5, colorFn: (x, yy, z) => M.wolfFrostBone(x, yy, z) }
        );
      }
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 6. c11_mhg_frostshell_armadillo_shieldmaul (Frostshell Armadillo Shield & Docked Ice-Maul Set - 100% 6-connected!)
function buildFrostshellArmadilloShieldmaul(id, ctx) {
  const g = grid(86, 142, 38, 0.0080);
  const shieldCx = 35;
  const cz = 19;

  // Convex 5-band articulated Frostshell Armadillo carapace targe grounded on twin iron-ice spurs (y = 0..132)
  for (let y = 7; y <= 130; y += 1) {
    const yn = (y - 68) / 62;
    const halfW = Math.round(24 * Math.sqrt(Math.max(0.18, 1 - yn * yn * 0.82)));
    const bandIdx = Math.floor((y - 7) / 24);
    const bandStep = ((y - 7) % 24) < 3 ? 1 : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const u = dx / Math.max(1, halfW);
      const dome = Math.round((1 - u * u) * 6) + bandStep;
      const zFront = cz + dome;
      g.box(shieldCx + dx, y, zFront - 4, shieldCx + dx, y, zFront - 3, M.darkIron, 1);
      const shellMat = bandIdx % 2 === 0 ? M.armadilloFrostShell : M.armadilloDeepShell;
      g.box(shieldCx + dx, y, zFront - 2, shieldCx + dx, y, zFront, shellMat, 1);
      if (Math.abs(dx) >= halfW - 1) {
        setV(g, shieldCx + dx, y, zFront + 1, M.frostSteel, 1);
      }
    }
  }
  for (const sx of [shieldCx - 12, shieldCx + 12]) {
    g.sculptTaperedSpine(
      [{ x: sx, y: 10, z: cz + 3, r: 3.6 }, { x: sx, y: 0, z: cz + 4, r: 1.8 }],
      { stepsPerSeg: 7, colorFn: (x, y, z) => M.frostSteel(x, y, z) }
    );
  }
  // Glowing frost-crystal spikes & lodestone central boss on shield front
  g.ellipsoid(shieldCx, 68, cz + 8, 8.5, 10.5, 3.2, M.darkIron, 1);
  g.ellipsoid(shieldCx, 68, cz + 10, 4.8, 6.2, 2.5, M.glowFrostCyan, MAT_GLOW);
  for (const [px, py] of [
    [shieldCx - 18, 96],
    [shieldCx - 18, 42],
    [shieldCx, 122],
    [shieldCx + 16, 102],
  ]) {
    g.sculptTaperedSpine(
      [{ x: px, y: py, z: cz + 4, r: 3.0 }, { x: px, y: py + 4, z: cz + 11, r: 1.1 }],
      { stepsPerSeg: 6, matKey: MAT_GLOW, colorFn: (x, y, z) => M.glowFrostWhite(x, y, z) }
    );
  }

  // Rear (-Z) shield forearm handle & docked Ice-Crusher War-Maul on +X holster clamps (x = 64, y = 4..136)
  strand(g, [[shieldCx - 9, 50, cz - 3], [shieldCx - 9, 68, cz - 9], [shieldCx - 9, 88, cz - 3]], M.darkIron, 1.5, 1);
  const maulX = 65;
  stampAxisProfile(g, maulX, cz, [[4, 1.8], [9, 4.5], [14, 2.8]], M.darkIron);
  stampCordGrip(g, maulX, cz, 14, 96, 2.7, 2.7, M.boarHideBrown, M.wolfSilverFur, M.frostSteel);
  // Heavy armadillo-osteoderm & frost-crystal maul head at top (y = 98..134)
  g.ellipsoid(maulX, 115, cz, 12.5, 11.5, 9.5, M.armadilloFrostShell, 1);
  g.box(maulX - 3, 102, cz - 10, maulX + 3, 128, cz + 10, M.darkIron, 1);
  g.sculptTaperedSpine(
    [{ x: maulX + 9, y: 115, z: cz, r: 5.0 }, { x: maulX + 16, y: 115, z: cz, r: 1.8 }],
    { stepsPerSeg: 6, matKey: MAT_GLOW, colorFn: (x, y, z) => M.glowFrostCyan(x, y, z) }
  );
  g.sculptTaperedSpine(
    [{ x: maulX, y: 125, z: cz, r: 4.0 }, { x: maulX, y: 136, z: cz, r: 1.2 }],
    { stepsPerSeg: 6, colorFn: (x, y, z) => M.wolfFrostBone(x, y, z) }
  );

  // Twin heavy forged-iron & leather docking brackets bolting the maul shaft solidly to the shield rim!
  g.box(shieldCx + 16, 36, cz - 3, maulX + 3, 43, cz + 3, M.darkIron, 1);
  g.box(shieldCx + 15, 84, cz - 3, maulX + 3, 91, cz + 3, M.darkIron, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 7. c11_mhg_hooktalon_vulture_longbow (Hooktalon Vulture Plume Longbow - continuous string & bone arrow!)
function buildHooktalonVultureLongbow(id, ctx) {
  const g = grid(66, 196, 26, 0.0075);
  const cz = 13;

  // Hollow alpine wing-bone recurve stave (y = 2..190) capped with inward-hooked black vulture talons
  const nockLow = [35, 7, cz];
  const nockHigh = [35, 185, cz];
  const pts = [];
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const y = 4 + t * 184;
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
      rx: absU < 0.16 ? 3.5 : Math.max(1.5, 3.1 - absU * 1.3),
      ry: 2.2,
      rz: absU < 0.16 ? 3.6 : Math.max(1.5, 3.2 - absU * 1.3),
    });
  }
  g.sculptTaperedSpine(pts, {
    stepsPerSeg: 4,
    colorFn: (x, y, z, t) => {
      if (Math.abs(t - 0.5) < 0.1) return M.boarHideBrown(x, y, z);
      return (Math.floor(y / 8) % 2 === 0) ? M.agedBone(x, y, z) : M.vultureAshPlume(x, y, z);
    },
  });

  // Wicked pitch-black inward-hooked vulture talons at lower (y = 0..10) and upper (y = 182..192) limb tips
  g.sculptTaperedSpine(
    [{ x: 35, y: 7, z: cz, r: 2.8 }, { x: 29, y: 1, z: cz, r: 1.8 }, { x: 23, y: 5, z: cz, r: 0.9 }],
    { stepsPerSeg: 6, colorFn: (x, y, z) => M.vultureBlackTalon(x, y, z) }
  );
  g.sculptTaperedSpine(
    [{ x: 35, y: 185, z: cz, r: 2.8 }, { x: 29, y: 192, z: cz, r: 1.8 }, { x: 23, y: 188, z: cz, r: 0.9 }],
    { stepsPerSeg: 6, colorFn: (x, y, z) => M.vultureBlackTalon(x, y, z) }
  );

  // Stiff grey-and-white vulture primary plume hand-shield around the riser + alpine frost gem
  g.ellipsoid(22, 96, cz, 4.8, 8.5, 4.8, M.vultureAshPlume, 1);
  g.ellipsoid(20, 96, cz, 3.0, 4.2, 5.4, M.glowFrostCyan, MAT_GLOW);
  for (const dir of [-1, 1]) {
    for (let f = 0; f < 4; f += 1) {
      const yBase = 96 + dir * (16 + f * 13);
      g.sculptTaperedSpine(
        [{ x: 17, y: yBase, z: cz, r: 2.2 }, { x: 8, y: yBase + dir * 15, z: cz + (f % 2 === 0 ? 1 : -1), r: 0.9 }],
        { stepsPerSeg: 7, colorFn: (x, y, z, t) => (t > 0.5 ? M.vultureSnowPlume(x, y, z) : M.vultureAshPlume(x, y, z)) }
      );
    }
  }

  // Continuous supercovered sinew bowstring + nocked bone-broadhead arrow locking string to riser!
  const drawNock = [49, 96, cz];
  strand(g, [nockLow, drawNock, nockHigh], M.vultureSnowPlume, 0.95, 1);
  strand(g, [drawNock, [10, 96, cz]], M.agedBone, 1.0, 1);
  g.sculptTaperedSpine(
    [{ x: 12, y: 96, z: cz, r: 2.8 }, { x: 4, y: 96, z: cz, r: 0.9 }],
    { stepsPerSeg: 6, matKey: MAT_GLOW, colorFn: (x, y, z) => M.glowFrostWhite(x, y, z) }
  );
  g.box(43, 93, cz, 48, 99, cz, M.vultureAshPlume, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 8. c11_mhg_sawclaw_reefcrab_switchaxe (Sawclaw Reefcrab Pincer Battleaxe)
function buildSawclawReefcrabSwitchaxe(id, ctx) {
  const g = grid(78, 198, 32, 0.0080);
  const cx = 34;
  const cz = 16;

  // Calcified shell-studded counterweight + long two-handed coral-hide shaft (y = 0..108)
  stampAxisProfile(g, cx, cz, [[0, 2.0], [6, 6.0], [13, 3.6]], M.darkIron);
  stampCordGrip(g, cx, cz, 13, 76, 3.3, 3.3, M.boarBristleBlack, M.ivoryTusk, M.agedBronze);
  stampAxisProfile(g, cx, cz, [[76, 3.5], [108, 4.8]], M.forgedSteel);

  // Mechanical morph-hinge gearbox & glowing coral-amber phial core (y = 108..134)
  g.box(cx - 7, 108, cz - 6, cx + 7, 134, cz + 6, M.darkIron, 1);
  g.box(cx - 4, 112, cz - 7, cx + 4, 130, cz + 7, M.glowAmberResin, MAT_GLOW);

  // Colossal scarlet-orange Sawclaw Reefcrab articulated crusher-pincer axe head (y = 114..192, x = 14..68)
  // Broad curving lower-front propodus axe blade (+X)
  for (let y = 114; y <= 186; y += 1) {
    const t = (y - 114) / 72;
    const reach = Math.round(10 + Math.sin(t * Math.PI * 0.88) * 24);
    for (let dx = 4; dx <= reach; dx += 1) {
      const u = dx / Math.max(1, reach);
      const halfThick = u > 0.82 ? 0 : u > 0.55 ? 2 : 4;
      const mat = u > 0.82 ? M.ivoryTusk : u > 0.35 ? M.reefCrabCoralRed : M.reefCrabDarkRed;
      g.box(cx + dx, y, cz - halfThick, cx + dx, y, cz + halfThick, mat, 1);
    }
    // Interlocking white porcelain saw-teeth along the outer cleaving arc
    if (y >= 122 && y <= 178 && (y - 122) % 8 === 0) {
      g.box(cx + reach, y - 1, cz - 1, cx + reach + 3, y + 2, cz + 1, M.ivoryTusk, 1);
    }
  }

  // Opposing upper movable dactyl pincer hook curving over top & rear (-X) counter-hook
  g.sculptTaperedSpine(
    [
      { x: cx - 2, y: 132, z: cz, r: 6.5 },
      { x: cx + 10, y: 168, z: cz, r: 5.0 },
      { x: cx + 26, y: 190, z: cz, r: 2.8 },
      { x: cx + 34, y: 184, z: cz, r: 1.3 },
    ],
    { stepsPerSeg: 10, colorFn: (x, y, z, t) => (t > 0.72 ? M.ivoryTusk(x, y, z) : M.reefCrabCoralRed(x, y, z)) }
  );
  g.sculptTaperedSpine(
    [{ x: cx - 5, y: 122, z: cz, r: 5.2 }, { x: cx - 19, y: 134, z: cz, r: 1.5 }],
    { stepsPerSeg: 8, colorFn: (x, y, z) => M.reefCrabDarkRed(x, y, z) }
  );

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 9. c11_mhg_voltfin_sharktooth_lance (Voltfin Sharktooth Heavy Lance)
function buildVoltfinSharktoothLance(id, ctx) {
  const g = grid(54, 218, 54, 0.0085);
  const cx = 27;
  const cz = 27;

  // Sharkskin rear grip & counterweight spike (y = 0..50)
  stampAxisProfile(g, cx, cz, [[0, 1.5], [8, 5.0], [15, 3.2]], M.forgedSteel);
  stampCordGrip(g, cx, cz, 15, 50, 3.3, 3.3, M.sharkDeepNavy, M.forgedSteel, M.frostSteel);

  // Pelagic-blue shark-fin & steel vamplate guard disc veined with glowing electric-cyan membranes (y = 50..76)
  for (let y = 50; y <= 76; y += 1) {
    const t = (y - 50) / 26;
    const r = 5.8 + Math.sin(t * Math.PI * 0.8) * 14.0;
    const ir = Math.ceil(r) + 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (y < 66 && d > 5.0 && d < r - 2.4) continue;
        const isVoltVein = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d > 6;
        const mat = isVoltVein ? M.glowVoltAqua : d > r - 1.4 ? M.frostSteel : M.sharkPelagicBlue;
        setV(g, cx + dx, y, cz + dz, mat, isVoltVein ? MAT_GLOW : 1);
      }
    }
  }

  // Four-ribbed pelagic lance spire (y = 75..213) + twin rows of triangular ivory shark teeth + spiral voltfin membrane
  for (let y = 75; y <= 213; y += 1) {
    const t = (y - 75) / 138;
    const r = Math.max(0.9, (1 - Math.pow(t, 0.88)) * 8.8 + 0.8);
    const ir = Math.ceil(r) + 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if ((Math.abs(dx) + Math.abs(dz)) * 0.75 > r) continue;
        const mat = t > 0.88 ? M.glowVoltAqua : Math.abs(dx) < 1.2 ? M.frostSteel : M.sharkPelagicBlue;
        setV(g, cx + dx, y, cz + dz, mat, t > 0.88 ? MAT_GLOW : 1);
      }
    }
    // Helical glowing electric dorsal-fin membrane wrapping around the lance shaft
    const ang = t * Math.PI * 5.0;
    const fx = cx + Math.cos(ang) * (r + 1.2);
    const fz = cz + Math.sin(ang) * (r + 1.2);
    strand(g, [[cx + Math.cos(ang) * (r * 0.6), y, cz + Math.sin(ang) * (r * 0.6)], [fx, y, fz]], M.glowVoltAqua, 0.9, MAT_GLOW);

    // Triangular white shark-tooth serrations lining +-X edges
    if (y >= 82 && y <= 192 && (y - 82) % 10 === 0) {
      for (const s of [-1, 1]) {
        g.sculptTaperedSpine(
          [{ x: cx + s * Math.max(1, r - 1), y, z: cz, r: 2.1 }, { x: cx + s * (r + 4.5), y: y + 3, z: cz, r: 0.9 }],
          { stepsPerSeg: 5, colorFn: (x, yy, z) => M.ivoryTusk(x, yy, z) }
        );
      }
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 10. c11_mhg_coralspine_turtle_towershield (Coralspine Carapace Greatshield)
function buildCoralspineTurtleTowershield(id, ctx) {
  const g = grid(80, 142, 38, 0.0080);
  const cx = 40;
  const cz = 18;

  // Domed hexagonal-scute sea-turtle carapace tower-shield framed in riveted aged bronze (y = 7..135)
  for (let y = 7; y <= 135; y += 1) {
    const yn = (y - 71) / 64;
    const halfW = Math.round(31 * Math.sqrt(Math.max(0.22, 1 - yn * yn * 0.72)));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const u = dx / Math.max(1, halfW);
      const dome = Math.round((1 - u * u) * 7);
      const zFront = cz + dome;
      g.box(cx + dx, y, zFront - 4, cx + dx, y, zFront - 3, M.ashHardwood, 1);
      // Hexagonal scute tessellation across the turtle carapace
      const scuteSeam = ((Math.floor((dx + 40) / 11) + Math.floor(y / 14)) % 2 === 0);
      const isBorder = Math.abs(dx) >= halfW - 2 || y <= 10 || y >= 132;
      const mat = isBorder ? M.agedBronze : scuteSeam ? M.turtleTealScute : M.turtleDeepScute;
      g.box(cx + dx, y, zFront - 2, cx + dx, y, zFront, mat, 1);
    }
  }

  // Twin bronze-shod sea-turtle flipper spurs grounding the shield at y = 0..9
  for (const sx of [cx - 16, cx + 16]) {
    g.sculptTaperedSpine(
      [{ x: sx, y: 11, z: cz + 3, r: 4.2 }, { x: sx, y: 0, z: cz + 4, r: 2.0 }],
      { stepsPerSeg: 7, colorFn: (x, y, z) => M.agedBronze(x, y, z) }
    );
  }

  // Clusters of crimson-pink & glowing rose calcified reef-coral spines sprouting across boss & upper crest (+Z)
  for (const [bx, by, tx, ty, tz, glow] of [
    [cx, 72, cx, 76, cz + 16, true],
    [cx - 8, 70, cx - 15, 78, cz + 14, false],
    [cx + 8, 70, cx + 15, 78, cz + 14, false],
    [cx - 14, 106, cx - 20, 118, cz + 12, true],
    [cx + 14, 106, cx + 20, 118, cz + 12, true],
    [cx, 114, cx, 128, cz + 13, false],
    [cx - 12, 40, cx - 17, 34, cz + 12, false],
    [cx + 12, 40, cx + 17, 34, cz + 12, true],
  ]) {
    g.sculptTaperedSpine(
      [{ x: bx, y: by, z: cz + 5, r: 3.6 }, { x: tx, y: ty, z: tz, r: 1.1 }],
      {
        stepsPerSeg: 8,
        matKey: glow ? MAT_GLOW : 1,
        colorFn: (x, y, z) => (glow ? M.glowCoralRose(x, y, z) : M.coralPinkSpine(x, y, z)),
      }
    );
  }

  // Rear (-Z) bronze & hardwood cross-battens + double arm-grip bars
  g.box(cx - 23, 46, cz - 5, cx + 23, 51, cz - 3, M.agedBronze, 1);
  g.box(cx - 23, 92, cz - 5, cx + 23, 97, cz - 3, M.agedBronze, 1);
  strand(g, [[cx - 10, 50, cz - 4], [cx - 10, 69, cz - 10], [cx - 10, 93, cz - 4]], M.darkIron, 1.5, 1);
  strand(g, [[cx + 10, 50, cz - 4], [cx + 10, 69, cz - 9], [cx + 10, 93, cz - 4]], M.boarHideBrown, 1.4, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 11. c11_mhg_sickletail_scorpion_saber (Sickletail Scorpion Hooked Saber)
function buildSickletailScorpionSaber(id, ctx) {
  const g = grid(58, 184, 26, 0.0075);
  const cx = 24;
  const cz = 13;

  // Desert-lizard hide saber grip + segmented chitin knuckle-bow guard (y = 0..46)
  stampAxisProfile(g, cx, cz, [[0, 1.8], [5, 4.6], [10, 2.8]], M.scorpionDarkChitin);
  stampCordGrip(g, cx, cz, 10, 42, 2.8, 2.6, M.boarHideBrown, M.scorpionAmberChitin, M.agedBronze);
  strand(
    g,
    [[cx, 10, cz], [cx + 11, 16, cz], [cx + 13, 30, cz], [cx + 10, 44, cz], [cx - 7, 45, cz]],
    M.scorpionAmberChitin,
    1.4,
    1
  );
  g.ellipsoid(cx, 45, cz, 4.0, 2.6, 4.2, M.glowAmberResin, MAT_GLOW);

  // Curved amber-chitin segmented saber blade (y = 46..168) + hooked black scorpion-stinger tip (y = 166..179)
  for (let y = 46; y <= 168; y += 1) {
    const t = (y - 46) / 122;
    const belly = Math.sin(t * Math.PI * 0.85) * 10;
    const bx = Math.round(cx + belly);
    const w = 7 + Math.round(Math.sin(t * Math.PI) * 2);
    for (let dx = -w; dx <= w; dx += 1) {
      const u = (dx + w) / Math.max(1, 2 * w);
      const halfThick = u > 0.78 ? 0 : u > 0.45 ? 1 : 2;
      const isVenomGroove = dx === -1 && y % 3 !== 0;
      if (isVenomGroove) {
        g.box(bx + dx, y, cz - 2, bx + dx, y, cz + 2, M.glowAmberResin, MAT_GLOW);
      } else {
        const segPlate = (Math.floor((y - 46) / 12) % 2 === 0);
        const mat = u > 0.78 ? M.paleGold : u > 0.42 ? M.agedBronze : segPlate ? M.scorpionAmberChitin : M.scorpionDarkChitin;
        g.box(bx + dx, y, cz - halfThick, bx + dx, y, cz + halfThick, mat, 1);
      }
    }
    // Segmented chitin dorsal barbs along -X back
    if ((y - 46) % 14 === 0 && y < 160) {
      strand(g, [[bx - w + 1, y, cz], [bx - w - 4, y - 5, cz]], M.vultureBlackTalon, 1.0, 1);
    }
  }

  // Wicked forward-hooked pitch-black & violet-venom scorpion stinger beak at saber apex (y = 166..179)
  g.sculptTaperedSpine(
    [
      { x: cx + 5, y: 166, z: cz, r: 4.5 },
      { x: cx + 14, y: 177, z: cz, r: 3.0 },
      { x: cx + 23, y: 171, z: cz, r: 1.8 },
      { x: cx + 26, y: 163, z: cz, r: 0.9 },
    ],
    {
      stepsPerSeg: 8,
      matKey: MAT_GLOW,
      colorFn: (x, y, z, t) => (t > 0.55 ? M.glowGarnetCrimson(x, y, z) : M.vultureBlackTalon(x, y, z)),
    }
  );

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 12. c11_mhg_ramhorn_redrock_breakermaul (Ramhorn Redrock Breaker Maul)
function buildRamhornRedrockBreakermaul(id, ctx) {
  const g = grid(84, 152, 50, 0.0080);
  const cx = 42;
  const cz = 25;

  // Heavy iron-ferruled redrock haft (y = 0..102)
  stampAxisProfile(g, cx, cz, [[0, 2.2], [6, 6.4], [12, 3.8]], M.darkIron);
  stampCordGrip(g, cx, cz, 12, 70, 3.4, 3.4, M.boarHideBrown, M.redrockHornCrimson, M.agedBronze);
  stampAxisProfile(g, cx, cz, [[70, 3.6], [96, 4.8], [102, 7.5]], M.darkIron);

  // Fractured redrock sandstone core block veined with glowing gold mineral seams (y = 98..140)
  for (let y = 98; y <= 138; y += 1) {
    for (let x = cx - 18; x <= cx + 18; x += 1) {
      for (let z = cz - 12; z <= cz + 12; z += 1) {
        if (Math.abs(x - cx) + Math.abs(z - cz) > 26) continue;
        const vein = Math.abs(Math.sin(x * 0.22 + y * 0.17) + Math.cos(z * 0.25 - y * 0.15)) < 0.15;
        if (vein && y > 102 && y < 134) {
          setV(g, x, y, z, M.glowMagmaGold, MAT_GLOW);
        } else {
          setV(g, x, y, z, (x + y) % 7 < 4 ? M.redrockSandstone : M.moltenBasaltCrust, 1);
        }
      }
    }
  }
  g.box(cx - 5, 96, cz - 13, cx + 5, 140, cz + 13, M.darkIron, 1);

  // Opposing twin massive coiled terracotta-crimson Ramhorn spirals riveted to -X and +X faces!
  for (const dirX of [-1, 1]) {
    const hornPts = [];
    for (let i = 0; i <= 20; i += 1) {
      const t = i / 20;
      const ang = t * Math.PI * 1.55;
      const rad = 13 - t * 6.5;
      const hx = cx + dirX * (15 + t * 18);
      const hy = 118 + Math.cos(ang) * rad;
      const hz = cz + Math.sin(ang) * (rad + 3);
      hornPts.push({ x: hx, y: hy, z: hz, r: Math.max(1.5, 6.8 - t * 4.8) });
    }
    g.sculptTaperedSpine(hornPts, {
      stepsPerSeg: 5,
      colorFn: (x, y, z, t) =>
        (Math.floor(t * 16) % 2 === 0 ? M.redrockHornCrimson(x, y, z) : M.moltenBasaltCrust(x, y, z)),
    });
  }
  // Upper sandstone crown spike (y = 138..148)
  g.sculptTaperedSpine(
    [{ x: cx, y: 137, z: cz, r: 5.5 }, { x: cx, y: 147, z: cz, r: 1.6 }],
    { stepsPerSeg: 8, colorFn: (x, y, z) => M.agedBronze(x, y, z) }
  );

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 13. c11_mhg_goldscale_python_spinesword (Goldscale Python Spine Greatsword)
function buildGoldscalePythonSpinesword(id, ctx) {
  const g = grid(62, 202, 26, 0.0080);
  const cx = 31;
  const cz = 13;

  // Segmented keratin rattle-tail pommel (y = 0..15) + savanna-hide grip (y = 15..48)
  stampAxisProfile(g, cx, cz, [[0, 1.5], [3, 3.8], [6, 4.6], [9, 3.6], [12, 4.8], [15, 3.2]], M.agedBone);
  stampCordGrip(g, cx, cz, 15, 48, 3.3, 3.1, M.pythonDarkScale, M.paleGold, M.burnishedGold);

  // Rearing golden Python-Jaw crossguard with curved ivory fangs & glowing amber eyes (y = 48..63)
  g.ellipsoid(cx, 54, cz, 9.0, 5.8, 6.5, M.pythonGoldScale, 1);
  setV(g, cx - 3, 57, cz + 7, M.glowMagmaOrange, MAT_GLOW);
  setV(g, cx + 3, 57, cz + 7, M.glowMagmaOrange, MAT_GLOW);
  for (const s of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx + s * 7, y: 54, z: cz, r: 4.0 },
        { x: cx + s * 19, y: 59, z: cz, r: 2.6 },
        { x: cx + s * 23, y: 51, z: cz, r: 1.1 },
      ],
      { stepsPerSeg: 8, colorFn: (x, y, z, t) => (t > 0.6 ? M.ivoryTusk(x, y, z) : M.pythonGoldScale(x, y, z)) }
    );
  }

  // Serpentine flamberge wave-edged golden greatsword blade with articulated python spine (y = 58..197)
  for (let y = 58; y <= 197; y += 1) {
    const waveX = Math.round(Math.sin((y - 58) * 0.14) * 3.2);
    const bx = cx + waveX;
    const w = y > 170 ? Math.max(1, Math.ceil((198 - y) * 0.44)) : 12;
    for (let dx = -w; dx <= w; dx += 1) {
      const ad = Math.abs(dx);
      const edge = w - ad;
      const halfThick = edge < 2 ? 0 : ad <= 3 ? 3 : 1;
      if (ad <= 1 && y < 180 && y % 6 < 2) {
        g.box(bx + dx, y, cz - 3, bx + dx, y, cz + 3, M.glowMagmaGold, MAT_GLOW);
      } else {
        const mat =
          edge < 2
            ? M.paleGold
            : ad <= 3
              ? (y % 6 < 4 ? M.pythonGoldScale : M.ivoryTusk)
              : M.burnishedGold;
        g.box(bx + dx, y, cz - halfThick, bx + dx, y, cz + halfThick, mat, 1);
      }
    }
  }

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 14. c11_mhg_moltenshell_heavy_arbalest (Moltenshell Basalt Heavy Arbalest - Y >= 80, continuous steel string!)
function buildMoltenshellHeavyArbalest(id, ctx) {
  const g = grid(86, 178, 44, 0.0080);
  const cx = 43;
  const cz = 22;

  // Upright siege display: grounded basalt pavise foot-shield & iron bipod spurs at y = 0..24
  for (const sx of [cx - 14, cx + 14]) {
    g.sculptTaperedSpine(
      [{ x: sx, y: 18, z: cz + 4, r: 4.2 }, { x: sx, y: 0, z: cz + 8, r: 2.0 }],
      { stepsPerSeg: 8, colorFn: (x, y, z) => M.darkIron(x, y, z) }
    );
  }
  // Heavy Moltenshell basalt siege shield-mantlet across lower front (y = 8..48, x = cx-20..cx+20)
  for (let y = 8; y <= 48; y += 1) {
    const hw = 20 - Math.round(Math.abs(y - 28) * 0.25);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const ember = Math.abs(dx) === 8 && y > 14 && y < 42;
      g.box(cx + dx, y, cz + 4, cx + dx, y, cz + 8, ember ? M.glowMagmaOrange : M.moltenBasaltCrust, ember ? MAT_GLOW : 1);
    }
  }

  // Massive vertical basalt-armored arbalest stock, twin-crank windlass winch & glowing magma flight-track (y = 10..162)
  g.box(cx - 5, 10, cz - 7, cx + 5, 158, cz + 4, M.moltenCharredRock, 1);
  g.box(cx - 6, 18, cz - 13, cx + 6, 38, cz - 6, M.ashHardwood, 1);
  // Twin-handle steel windlass winch axle at y = 58
  g.box(cx - 15, 56, cz - 3, cx + 15, 60, cz + 1, M.forgedSteel, 1);
  g.box(cx - 16, 48, cz - 3, cx - 14, 58, cz - 1, M.agedBronze, 1);
  g.box(cx + 14, 58, cz - 3, cx + 16, 68, cz - 1, M.agedBronze, 1);

  // Glowing ember magma ribs along the barrel flight groove
  for (let y = 64; y <= 154; y += 1) {
    g.box(cx - 1, y, cz + 4, cx + 1, y, cz + 5, y % 8 < 5 ? M.glowMagmaOrange : M.glowMagmaGold, MAT_GLOW);
  }

  // Sweeping laminated spring-steel & basalt prods (bow-arms) spanning x = 8..78 at y = 116..146
  for (const s of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx + s * 5, y: 142, z: cz, r: 5.5 },
        { x: cx + s * 21, y: 136, z: cz, r: 4.2 },
        { x: cx + s * 34, y: 118, z: cz, r: 2.5 },
      ],
      { stepsPerSeg: 12, colorFn: (x, y, z, t) => (t < 0.45 ? M.moltenBasaltCrust(x, y, z) : M.forgedSteel(x, y, z)) }
    );
  }

  // Continuous supercovered braided steel bowstring locked from left prod tip [9, 118] -> trigger nut [cx, 62] -> right prod tip [77, 118]!
  strand(g, [[cx - 34, 118, cz + 2], [cx, 62, cz + 4], [cx + 34, 118, cz + 2]], M.brightEdge, 1.05, 1);

  // Loaded glowing molten-core siege bolt seated in the track and projecting from the muzzle to y = 173
  strand(g, [[cx, 62, cz + 5], [cx, 162, cz + 5]], M.darkIron, 1.3, 1);
  g.sculptTaperedSpine(
    [{ x: cx, y: 158, z: cz + 5, r: 3.6 }, { x: cx, y: 173, z: cz + 5, r: 1.0 }],
    { stepsPerSeg: 8, matKey: MAT_GLOW, colorFn: (x, y, z) => M.glowMagmaGold(x, y, z) }
  );

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 15. c11_mhg_flamethroat_salamander_lance (Flamethroat Salamander Vent-Lance)
function buildFlamethroatSalamanderLance(id, ctx) {
  const g = grid(54, 216, 54, 0.0085);
  const cx = 27;
  const cz = 27;

  // Ash-iron counterweight + heat-insulated salamander-hide grip (y = 0..50)
  stampAxisProfile(g, cx, cz, [[0, 1.6], [8, 5.2], [15, 3.4]], M.darkIron);
  stampCordGrip(g, cx, cz, 15, 50, 3.3, 3.3, M.salamanderAshHide, M.salamanderFlameScale, M.agedBronze);

  // Heavy hexagonal flame-branded siege vamplate shield guard (y = 50..78)
  for (let y = 50; y <= 78; y += 1) {
    const t = (y - 50) / 28;
    const r = 6.0 + Math.sin(t * Math.PI * 0.8) * 14.5;
    const ir = Math.ceil(r) + 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const hexD = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866);
        if (hexD > r) continue;
        if (y < 66 && hexD > 5.2 && hexD < r - 2.4) continue;
        const isFlameCrest = Math.abs(hexD - r * 0.62) < 1.1 && y >= 56 && y <= 68;
        const mat = isFlameCrest ? M.glowMagmaOrange : hexD > r - 1.4 ? M.darkIron : M.salamanderFlameScale;
        setV(g, cx + dx, y, cz + dz, mat, isFlameCrest ? MAT_GLOW : 1);
      }
    }
  }

  // Ribbed crimson throat-scale & black-iron lance barrel (y = 76..156) + slotted glowing flame-vent muzzle (y = 156..186) + bayonet tip
  for (let y = 76; y <= 184; y += 1) {
    const t = (y - 76) / 108;
    const r = 8.4 - t * 3.4;
    const ir = Math.ceil(r) + 1;
    const isVentZone = y >= 152 && y <= 180 && y % 5 < 3;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const isSlot = isVentZone && (Math.abs(dx) <= 1.5 || Math.abs(dz) <= 1.5);
        if (isSlot) {
          setV(g, cx + dx, y, cz + dz, d < r * 0.55 ? M.glowMagmaGold : M.glowMagmaOrange, MAT_GLOW);
        } else {
          const throatRib = (Math.floor(y / 6) % 2 === 0);
          const mat = d > r - 1.5 ? (throatRib ? M.salamanderFlameScale : M.darkIron) : M.forgedSteel;
          setV(g, cx + dx, y, cz + dz, mat, 1);
        }
      }
    }
  }

  // Three-edged quenched steel bayonet lance tip (y = 182..212)
  g.sculptTaperedSpine(
    [{ x: cx, y: 182, z: cz, r: 5.0 }, { x: cx, y: 212, z: cz, r: 0.9 }],
    { stepsPerSeg: 14, colorFn: (x, y, z, t) => (t > 0.7 ? M.brightEdge(x, y, z) : M.forgedSteel(x, y, z)) }
  );

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

// 16. c11_mhg_obsidian_houndfang_stilettos (Obsidian Houndfang Twin Stilettos - 100% 6-connected!)
function buildObsidianHoundfangStilettos(id, ctx) {
  const g = grid(80, 140, 28, 0.0065);
  const cz = 14;

  for (const side of [-1, 1]) {
    const baseX = 40 + side * 13;
    const zOff = cz + side * 2;

    // Pale-olm bone pommel + dark hound-hide grip (y = 0..34)
    stampAxisProfile(g, baseX, zOff, [[0, 1.7], [5, 4.2], [10, 2.6]], M.ivoryTusk);
    stampCordGrip(g, baseX, zOff, 10, 34, 2.5, 2.4, M.obsidianPlum, M.ivoryTusk, M.darkIron);

    // Blind-Olm pale curved bone-hook knuckle guard sweeping around outer hand (y = 10..38)
    strand(
      g,
      [
        [baseX, 10, zOff],
        [baseX + side * 11, 15, zOff],
        [baseX + side * 13, 27, zOff],
        [baseX + side * 9, 37, zOff],
        [baseX - side * 4, 36, zOff],
      ],
      M.ivoryTusk,
      1.3,
      1
    );

    // Triangular-ribbed glassy obsidian stiletto blade leaning gently inward to cross near apex (y = 36..135)
    for (let y = 36; y <= 135; y += 1) {
      const t = (y - 36) / 99;
      const bx = Math.round(baseX - side * t * 11);
      const w = Math.max(1, Math.round((1 - Math.pow(t, 0.92)) * 5.2 + 0.6));
      for (let d = -w; d <= w; d += 1) {
        const ad = Math.abs(d);
        const halfThick = ad === 0 ? Math.max(1, Math.round(w * 0.65)) : ad < w ? 1 : 0;
        const isGarnetCore = ad === 0 && y < 120 && y % 2 === 0;
        if (isGarnetCore) {
          g.box(bx + d, y, zOff - halfThick, bx + d, y, zOff + halfThick, M.glowGarnetCrimson, MAT_GLOW);
        } else {
          const mat = ad === w ? M.obsidianPlum : M.obsidianGlass;
          g.box(bx + d, y, zOff - halfThick, bx + d, y, zOff + halfThick, mat, 1);
        }
      }
    }
  }

  // X-crossed twin-scabbard dark-iron harness & garnet hound-crest buckle uniting both stilettos into 1 component
  strand(g, [[27, 35, cz - 2], [40, 37, cz], [53, 35, cz + 2]], M.darkIron, 1.5, 1);
  strand(g, [[26, 56, cz - 2], [40, 64, cz], [54, 72, cz + 2]], M.darkIron, 1.35, 1);
  strand(g, [[26, 72, cz - 2], [40, 64, cz], [54, 56, cz + 2]], M.darkIron, 1.35, 1);
  g.ellipsoid(40, 64, cz, 4.8, 4.8, 3.8, M.ivoryTusk, 1);
  g.ellipsoid(40, 64, cz, 2.8, 2.8, 4.4, M.glowGarnetCrimson, MAT_GLOW);
  // Stiletto blades also cross and interlock cleanly at upper intersection (y = 122..129)
  strand(g, [[37, 125, cz - 2], [40, 126, cz], [43, 125, cz + 2]], M.obsidianPlum, 1.0, 1);

  ensureSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 1 MID-TIER ARSENAL V3 REGISTRY & UPGRADER (First 16 Upgraded)
 * ========================================================================== */

export const PART1_MID_TIER_ARSENAL_V3_SPECS = Object.freeze({
  c11_mhg_woodsplitter_tusk_greatsword: {
    vs: 0.0080,
    build: buildWoodsplitterTuskGreatsword,
    span: [53, 203, 15],
  },
  c11_mhg_crestlizard_venom_katana: {
    vs: 0.0075,
    build: buildCrestlizardVenomKatana,
    span: [32, 184, 13],
  },
  c11_mhg_mossbear_paw_greatmaul: {
    vs: 0.0080,
    build: buildMossbearPawGreatmaul,
    span: [54, 145, 31],
  },
  c11_mhg_sicklewind_twintail_blades: {
    vs: 0.0065,
    build: buildSicklewindTwintailBlades,
    span: [67, 132, 13],
  },
  c11_mhg_icefang_wolfspine_sword: {
    vs: 0.0075,
    build: buildIcefangWolfspineSword,
    span: [47, 189, 15],
  },
  c11_mhg_frostshell_armadillo_shieldmaul: {
    vs: 0.0080,
    build: buildFrostshellArmadilloShieldmaul,
    span: [72, 138, 23],
  },
  c11_mhg_hooktalon_vulture_longbow: {
    vs: 0.0075,
    build: buildHooktalonVultureLongbow,
    span: [47, 194, 11],
  },
  c11_mhg_sawclaw_reefcrab_switchaxe: {
    vs: 0.0080,
    build: buildSawclawReefcrabSwitchaxe,
    span: [58, 193, 15],
  },
  c11_mhg_voltfin_sharktooth_lance: {
    vs: 0.0085,
    build: buildVoltfinSharktoothLance,
    span: [39, 214, 39],
  },
  c11_mhg_coralspine_turtle_towershield: {
    vs: 0.0080,
    build: buildCoralspineTurtleTowershield,
    span: [63, 136, 22],
  },
  c11_mhg_sickletail_scorpion_saber: {
    vs: 0.0075,
    build: buildSickletailScorpionSaber,
    span: [39, 181, 9],
  },
  c11_mhg_ramhorn_redrock_breakermaul: {
    vs: 0.0080,
    build: buildRamhornRedrockBreakermaul,
    span: [69, 149, 33],
  },
  c11_mhg_goldscale_python_spinesword: {
    vs: 0.0080,
    build: buildGoldscalePythonSpinesword,
    span: [49, 198, 13],
  },
  c11_mhg_moltenshell_heavy_arbalest: {
    vs: 0.0080,
    build: buildMoltenshellHeavyArbalest,
    span: [73, 175, 24],
  },
  c11_mhg_flamethroat_salamander_lance: {
    vs: 0.0085,
    build: buildFlamethroatSalamanderLance,
    span: [41, 213, 45],
  },
  c11_mhg_obsidian_houndfang_stilettos: {
    vs: 0.0065,
    build: buildObsidianHoundfangStilettos,
    span: [55, 136, 13],
  },
});

export function upgradeMidTierArsenalPart1Entry(entry) {
  if (!entry) return entry;
  const cfg = PART1_MID_TIER_ARSENAL_V3_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
