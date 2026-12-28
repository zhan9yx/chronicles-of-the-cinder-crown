/**
 * @file src/content/packs/loot/traveler_gear_and_backpacks/packsB.js
 * Remaining 3 profession & faction travel backpacks for
 * `pack_traveler_gear_and_backpacks`:
 *   4. gear_steppe_falconer_quiver_pack
 *   5. gear_scholar_scroll_case_pack
 *   6. gear_ranger_pelts_and_trap_pack
 *
 * Hero outer face points toward +Z; padded shoulder harness sits on -Z so
 * standalone prop inspection showcases the rich silhouette immediately while
 * character back-mounting applies rotationRad.y = Math.PI.
 *
 * Zero Three.js imports, zero matte_voxel, zero static fluids, strictly
 * 6-connected and grounded at y === 0 with rawPruned === 0.
 */

import {
  clearSafe,
  drawBackpackHarness,
  drawBeam,
  drawCap,
  drawConnectedRing3D,
  drawCylinderX,
  drawCylinderY,
  drawEllipsoid,
  drawStrapBuckle,
  drawSuperBodyLayer,
  finishBackpackProp,
  hash3,
  lerp,
  makePackGrid,
  makePackPalettes,
  setSafe,
  shadeHex,
} from './packsA.js';

/**
 * 4. `gear_steppe_falconer_quiver_pack` (~0.58m W x 0.40m D x 0.78m H at VS=0.01m)
 * Tooled ochre-and-crimson leather nomad quiver pack filled with feathered
 * steppe arrows, curved bow-case sleeve & braided horsehair tassel.
 */
export function buildSteppeFalconerQuiverPack(ctx = {}) {
  const id = 'gear_steppe_falconer_quiver_pack';
  const VS = 0.01;
  const g = makePackGrid(70, 86, 52, VS, [
    'fur', 'fabric', 'feather', 'endgrain', 'timber', 'brass', 'iron', 'glaze',
  ]);
  const P = makePackPalettes();
  const cx = 35;
  const cz = 25;

  // Grounded brass-shod ochre leather skid feet (y = 0..2)
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 11 - 4, 0, cz - 8, cx + sx * 11 + 4, 2, cz + 8, P.ochreDark, 'fur');
    g.box(cx + sx * 11 - 3, 0, cz + 6, cx + sx * 11 + 3, 2, cz + 9, P.brassDeep, 'brass');
  }
  // Carved timber internal spine heel base
  g.box(cx - 15, 2, cz - 7, cx + 15, 4, cz + 8, P.walnutXZ, 'timber');

  // Main tooled ochre-leather & crimson nomad quiver-satchel torso (y = 4..49)
  for (let y = 4; y <= 49; y += 1) {
    const t = (y - 4) / 45;
    const hw = lerp(15.2, 17.6, t) + Math.sin(t * Math.PI) * 1.1;
    const hd = lerp(8.5, 10.2, t) + Math.sin(t * Math.PI) * 0.9;
    const isKilimBand = y >= 22 && y <= 34;
    const isCrimsonUpper = y >= 41 && y <= 46;
    drawSuperBodyLayer(g, cx, y, cz, hw, hd, 2.5, (x, py, z) => {
      if (isKilimBand) {
        // Woven crimson kilim band with ochre-gold diamond motif
        const dx = ((x - cx) + 48) % 10 - 5;
        const dy = py - 28;
        const md = Math.abs(dx) + Math.abs(dy);
        if (md === 4 || md === 3) return P.goldSilk(x, py, z);
        if (md <= 1) return P.creamWool(x, py, z);
        return P.crimsonFelt(x, py, z);
      }
      if (isCrimsonUpper) return P.crimsonFelt(x, py, z);
      // Tooled golden-ochre leather border panels
      return (py <= 6 || Math.abs(x - cx) >= Math.floor(hw) - 1) ? P.ochreDark(x, py, z) : P.ochreLeather(x, py, z);
    }, isKilimBand || isCrimsonUpper ? 'fabric' : 'fur');
  }
  // Hollow shallow upper quiver recess (y = 46..49) so arrows emerge cleanly inside rim!
  for (let y = 46; y <= 49; y += 1) {
    for (let x = cx - 12; x <= cx + 11; x += 1) {
      for (let z = cz - 5; z <= cz + 6; z += 1) {
        clearSafe(g, x, y, z);
      }
    }
  }
  // Turquoise steppe beadwork dots inlaid along lower & upper kilim edges (+Z)
  for (let dx = -10; dx <= 10; dx += 4) {
    setSafe(g, cx + dx, 21, cz + 10, P.turquoiseBead, 'glaze');
    setSafe(g, cx + dx, 21, cz + 11, P.turquoiseBead, 'glaze');
    setSafe(g, cx + dx, 35, cz + 10, P.turquoiseBead, 'glaze');
    setSafe(g, cx + dx, 35, cz + 11, P.turquoiseBead, 'glaze');
  }

  // Front (+Z) falconry lure pouch + brass Khanate sun-rosette medallion!
  for (let y = 8; y <= 20; y += 1) {
    const zF = cz + (y >= 17 ? 13 : 14);
    for (let x = cx - 11; x <= cx + 11; x += 1) {
      if (y === 8 && Math.abs(x - cx) > 9) continue;
      const isFlapTrim = y === 15 || y === 16 || Math.abs(x - cx) === 11;
      setSafe(g, x, y, zF, isFlapTrim ? P.ochreDark : P.crimsonFelt, isFlapTrim ? 'fur' : 'fabric');
      setSafe(g, x, y, zF - 1, P.crimsonFelt, 'fabric');
      setSafe(g, x, y, zF - 2, P.ochreLeather, 'fur');
      setSafe(g, x, y, zF - 3, P.ochreLeather, 'fur');
    }
  }
  // Central brass sun-rosette medallion on kilim face (y = 28, z = cz+12)
  drawEllipsoid(g, cx, 28, cz + 11, 4.4, 4.4, 1.3, P.brassDeep, 'brass');
  drawEllipsoid(g, cx, 28, cz + 12, 3.0, 3.0, 1.0, P.brassBright, 'brass');
  drawEllipsoid(g, cx, 28, cz + 13, 1.4, 1.4, 0.7, P.turquoiseBead, 'glaze');
  // 8 connected radial sun rays seated cleanly into backing disk
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    drawBeam(
      g,
      [cx + Math.round(Math.cos(a) * 2.5), 28 + Math.round(Math.sin(a) * 2.5), cz + 11],
      [cx + Math.round(Math.cos(a) * 4.8), 28 + Math.round(Math.sin(a) * 4.8), cz + 11],
      0.55,
      0.45,
      P.brassBright,
      'brass'
    );
  }
  // Twin vertical brass-buckled harness front tie straps
  for (const sx of [-1, 1]) {
    const stX = cx + sx * 8;
    g.box(stX - 1, 7, cz + 11, stX + 1, 44, cz + 12, P.ochreDark, 'fur');
    drawStrapBuckle(g, stX, 15, cz + 14, 2, 1, P.brassBright, P.brassDeep, 'brass', 1);
  }
  // Forged-iron falconry stirrup D-ring on lower right front edge
  drawConnectedRing3D(g, cx + 12, 10, cz + 13, 2.2, [1, 0, 0], [0, 1, 0], P.iron, 'iron', 0.45, { segs: 16 });
  g.box(cx + 11, 11, cz + 9, cx + 13, 13, cz + 12, P.ochreDark, 'fur');

  // Plush silver-cream wolf-fur quiver collar cuff ringing top mouth (y = 47..53)
  for (let y = 47; y <= 53; y += 1) {
    const t = (y - 47) / 6;
    const hw = 18.2 + Math.sin(t * Math.PI) * 1.4;
    const hd = 10.6 + Math.sin(t * Math.PI) * 1.1;
    for (let dz = -Math.ceil(hd + 1); dz <= Math.ceil(hd + 1); dz += 1) {
      for (let dx = -Math.ceil(hw + 1); dx <= Math.ceil(hw + 1); dx += 1) {
        const nx = Math.abs(dx) / hw;
        const nz = Math.abs(dz) / hd;
        const d = Math.pow(Math.pow(nx, 2.4) + Math.pow(nz, 2.4), 1 / 2.4);
        if (d <= 1.04 && d >= 0.72) {
          setSafe(g, cx + dx, y, cz + dz, hash3(cx + dx, y, cz + dz, 41) > 0.35 ? P.wolfPeltCream : P.wolfPelt, 'fur');
        }
      }
    }
  }

  // 11 distinct feathered steppe arrows fanning dramatically out of quiver mouth!
  const fletchColors = [
    (x, y, z) => (y % 3 === 0 ? 0x6c5438 : 0xe4dcc8), // Barred steppe eagle ivory
    (x, y, z) => (y % 4 === 0 ? 0xe4dcc8 : 0xa6282a), // Khanate crimson fletching
    (x, y, z) => (y % 3 === 0 ? 0x825420 : 0xd8a846), // Golden falcon amber
  ];
  const arrowSpecs = [
    [-10, 2, -16, 76, 7, 0],
    [-6, -2, -11, 80, 2, 1],
    [-3, 3, -5, 74, 9, 2],
    [0, -2, 1, 79, 0, 0],
    [3, 3, 6, 75, 8, 1],
    [6, -2, 11, 80, 1, 2],
    [9, 1, 15, 74, 6, 0],
    [-8, 1, -13, 68, 4, 2],
  ];
  for (const [bx, bz, tx, ty, tz, fcIdx] of arrowSpecs) {
    const p0 = [cx + bx, 45, cz + bz];
    const p1 = [cx + tx, ty, cz + tz];
    // Turned birch shaft firmly seated down into quiver body (y = 45)
    drawBeam(g, p0, p1, 0.72, 0.65, P.birchShaft, 'endgrain');
    // 3-vane feather fletching following exact shaft centerline (zero float!)
    const vaneCol = fletchColors[fcIdx];
    const vaneSteps = 10;
    for (let s = 0; s <= vaneSteps; s += 1) {
      const vt = lerp(0.70, 0.94, s / vaneSteps);
      const sx = Math.round(lerp(p0[0], p1[0], vt));
      const sy = Math.round(lerp(p0[1], p1[1], vt));
      const sz = Math.round(lerp(p0[2], p1[2], vt));
      const wing = s <= 1 || s >= vaneSteps - 1 ? 1 : 2;
      for (let ox = -wing; ox <= wing; ox += 1) {
        setSafe(g, sx + ox, sy, sz, vaneCol, 'feather');
      }
      for (let oz = -1; oz <= wing; oz += 1) {
        setSafe(g, sx, sy, sz + oz, vaneCol, 'feather');
      }
      // Re-stamp shaft core continuity in case neighboring vane overwrote shaft
      if (s === 0 || s === vaneSteps) {
        setSafe(g, sx, sy, sz, P.birchShaft, 'endgrain');
      }
    }
    // Dark iron/horn nock notch tip
    setSafe(g, p1[0], p1[1], p1[2], P.ironDark, 'iron');
  }

  // Left Flank (-X): Curved nomadic bow-case sleeve (*gorytos*) + recurve bow tips
  // Anchor mounting straps linking bow-case tightly along left quiver wall
  g.box(cx - 21, 14, cz - 3, cx - 14, 17, cz + 4, P.ochreDark, 'fur');
  g.box(cx - 22, 34, cz - 3, cx - 14, 37, cz + 4, P.ochreDark, 'fur');
  // Curved leather gorytos sleeve body sweeping upward from y = 6..56
  const sleevePts = [];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const py = Math.round(lerp(7, 56, t));
    const px = Math.round(cx - 20 - Math.sin(t * Math.PI) * 5.2);
    const pz = Math.round(cz + lerp(2, 4, t) + Math.sin(t * Math.PI) * 2.5);
    sleevePts.push([px, py, pz]);
  }
  for (let i = 0; i < sleevePts.length - 1; i += 1) {
    const t = i / (sleevePts.length - 1);
    const r = lerp(3.4, 4.4, Math.sin(t * Math.PI * 0.85));
    const isTrim = i === 0 || i === 1 || i === sleevePts.length - 2;
    drawBeam(g, sleevePts[i], sleevePts[i + 1], r, r, isTrim ? P.brass : (t > 0.35 && t < 0.65 ? P.crimsonFelt : P.ochreLeather), isTrim ? 'brass' : (t > 0.35 && t < 0.65 ? 'fabric' : 'fur'));
  }
  // Curved laminated walnut & horn recurve bow-tip (siyah) peeking cleanly out top!
  const bTop = sleevePts[sleevePts.length - 1];
  drawBeam(g, [bTop[0], bTop[1] - 2, bTop[2]], [bTop[0] - 4, 65, bTop[2] + 3], 1.5, 1.15, P.walnutXY, 'timber');
  drawBeam(g, [bTop[0] - 4, 65, bTop[2] + 3], [bTop[0] - 1, 72, bTop[2] + 6], 1.15, 0.75, P.walnutXY, 'timber');
  // Brass ferrule tip cap on recurve limb
  setSafe(g, bTop[0] - 1, 72, bTop[2] + 6, P.brassBright, 'brass');
  setSafe(g, bTop[0] - 2, 71, bTop[2] + 5, P.brass, 'brass');
  // Brass decorative strap band across mid sleeve
  drawCap(g, cx - 25, 31, cz + 5, 4.6, P.brassBright, 'brass');

  // Right Flank (+X): Braided dark-chestnut horsehair tassel + brass/turquoise bell cap
  g.box(cx + 15, 39, cz - 1, cx + 21, 42, cz + 3, P.ochreDark, 'fur');
  setSafe(g, cx + 21, 40, cz + 1, P.brassBright, 'brass');
  const tX = cx + 23;
  const tZ = cz + 1;
  // Bell-shaped brass tassel cap ringed in turquoise glaze beads
  drawCylinderY(g, tX, 34, 39, tZ, 3.2, 2.0, P.brassBright, 'brass');
  drawCap(g, tX, 34, tZ, 3.5, P.turquoiseBead, 'glaze');
  // Keep tassel solidly bridged against side leather strap for zero pruning
  g.box(cx + 16, 26, cz - 1, cx + 22, 29, cz + 3, P.ochreDark, 'fur');
  // Thick flowing braided horsehair core + flared whisk skirt (y = 14..34)
  for (let y = 14; y <= 34; y += 1) {
    const t = (34 - y) / 20;
    const rad = t < 0.45 ? 2.2 : lerp(2.2, 4.0, (t - 0.45) / 0.55);
    const waveX = Math.round(Math.sin(t * 7.5) * 0.7);
    drawCap(g, tX + waveX, y, tZ, rad, (x, py, z) => {
      const braid = ((x + z + Math.floor(py / 2)) % 3);
      return braid === 0 ? 0x623b26 : (braid === 1 ? P.horsehair(x, py, z) : 0x2c1a12);
    }, 'fur');
  }
  // Small lower iron-ringed falconry tether pouch (y = 7..14)
  g.box(cx + 16, 7, cz - 3, cx + 21, 14, cz + 5, P.ochreLeather, 'fur');
  setSafe(g, cx + 21, 11, cz + 1, P.brass, 'brass');

  // Back (-Z) crimson-trimmed ochre leather nomad harness
  drawBackpackHarness(g, cx, cz - 10, {
    strapCol: P.ochreLeather,
    padCol: P.ochreDark,
    trimCol: P.crimsonFelt,
    trimMat: 'fabric',
    buckleCol: P.brassBright,
    halfSpan: 9,
    topY: 46,
    botY: 8,
    strapBow: 7,
  });

  return finishBackpackProp(id, g, ctx, {
    craftTier: 'v3_mastercraft',
  });
}

/**
 * 5. `gear_scholar_scroll_case_pack` (~0.56m W x 0.40m D x 0.75m H at VS=0.01m)
 * Astral Monastery leather codex pack housing twin brass-capped parchment
 * scroll tubes, iron-clasped grimoire & glowing sapphire reading lantern.
 */
export function buildScholarScrollCasePack(ctx = {}) {
  const id = 'gear_scholar_scroll_case_pack';
  const VS = 0.01;
  const g = makePackGrid(68, 84, 52, VS, [
    'fur', 'brass', 'fabric', 'silk', 'iron', 'emissive_rune', 'glass', 'timber',
  ]);
  const P = makePackPalettes();
  const cx = 34;
  const cz = 25;

  // Grounded forged-iron & dark-walnut base skids (y = 0..2)
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 12 - 4, 0, cz - 8, cx + sx * 12 + 4, 2, cz + 9, P.ironDark, 'iron');
    g.box(cx + sx * 12 - 3, 2, cz - 8, cx + sx * 12 + 3, 4, cz + 8, P.walnutZY, 'timber');
  }
  // Walnut bottom & back-board spine frame
  g.box(cx - 17, 3, cz - 8, cx + 17, 5, cz + 9, P.walnutXZ, 'timber');
  g.box(cx - 17, 4, cz - 8, cx + 17, 50, cz - 6, P.walnutXY, 'timber');

  // Rich burgundy-mahogany tooled leather codex satchel body (y = 5..47)
  for (let y = 5; y <= 47; y += 1) {
    const t = (y - 5) / 42;
    const rx = lerp(16.8, 16.0, t) + Math.sin(t * Math.PI) * 0.6;
    const rz = lerp(8.8, 8.2, t) + Math.sin(t * Math.PI) * 0.5;
    drawSuperBodyLayer(g, cx, y, cz, rx, rz, 3.2, (x, py, z) => (py <= 7 || py >= 45 || Math.abs(x - cx) >= 15) ? P.burgundyDark(x, py, z) : P.burgundyLeather(x, py, z), 'fur');
  }
  // Brass corner protector bosses on lower satchel box
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 15 - 1, 5, cz + 6, cx + sx * 15 + 1, 9, cz + 9, P.brass, 'brass');
    g.box(cx + sx * 15 - 1, 43, cz + 5, cx + sx * 15 + 1, 47, cz + 8, P.brass, 'brass');
  }

  // Front (+Z) royal-blue Astral silk mantle flap with gold embroidery & swallowtail ribbon
  for (let y = 29; y <= 48; y += 1) {
    const t = (y - 29) / 19;
    const w = Math.round(lerp(13.0, 15.6, Math.min(1, t * 1.4)));
    const zF = cz + Math.round(lerp(11.0, 9.2, t * t) + Math.sin(t * Math.PI) * 1.6);
    for (let x = cx - w; x <= cx + w; x += 1) {
      if (y === 29 && Math.abs(x - cx) > 9) continue;
      const isGoldEdge = y === 30 || Math.abs(x - cx) >= w - 1;
      for (let z = cz + 7; z <= zF; z += 1) {
        if (z < zF - 1 && y < 46) continue;
        setSafe(g, x, y, z, isGoldEdge ? P.goldSilk : P.astralSilk, 'silk');
      }
    }
  }
  // Embroidered star-diamond emblem on royal-blue silk hood
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) === 3 || (dx === 0 && dy === 0)) {
        setSafe(g, cx + dx, 41 + dy, cz + 12, P.brassBright, 'brass');
      }
    }
  }
  // Ornate brass astrolabe buckle locking silk flap (y = 32, z = cz+12, LOD1-crisp sapphire core)
  drawConnectedRing3D(g, cx, 32, cz + 12, 3.2, [1, 0, 0], [0, 1, 0], P.brassBright, 'brass', 0.55, { segs: 20 });
  g.box(cx - 2, 31, cz + 11, cx + 2, 33, cz + 12, P.brassDeep, 'brass');
  g.box(cx - 1, 31, cz + 13, cx, 32, cz + 13, P.sapphireGlow, 'emissive_rune');

  // Iron-clasped bound grimoire nested in front leather cradle (y = 9..28, +Z!)
  // Leather lower holster cradle + corner rivets
  g.box(cx - 12, 7, cz + 7, cx + 12, 11, cz + 14, P.burgundyDark, 'fur');
  g.box(cx - 12, 9, cz + 13, cx + 12, 12, cz + 14, P.burgundyLeather, 'fur');
  g.box(cx - 12, 10, cz + 14, cx - 10, 12, cz + 15, P.brass, 'brass');
  g.box(cx + 10, 10, cz + 14, cx + 12, 12, cz + 15, P.brass, 'brass');
  // Thick spell-grimoire angled slightly upright inside cradle (x=cx-10..cx+10, y=10..27)
  // Rear leather cover + spine ribs
  g.box(cx - 10, 10, cz + 9, cx + 10, 26, cz + 10, P.burgundyDark, 'fur');
  // Cream stacked parchment page block (proud fore-edge & top edge visible from Front + 3/4!)
  g.box(cx - 9, 11, cz + 10, cx + 10, 26, cz + 12, P.parchmentEdge, 'fabric');
  g.box(cx - 9, 25, cz + 11, cx + 10, 27, cz + 13, P.parchmentEdge, 'fabric');
  // Front leather cover board trimmed 1 vox inside fore-edge so cream pages gleam on right edge
  g.box(cx - 10, 10, cz + 13, cx + 8, 25, cz + 13, P.burgundyLeather, 'fur');
  // Gold-framed embossed star-diamond boss centered on grimoire cover
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) <= 3 && (Math.abs(dx) + Math.abs(dy) >= 2 || (dx === 0 && dy === 0))) {
        setSafe(g, cx - 1 + dx, 17 + dy, cz + 14, P.brassBright, 'brass');
      }
    }
  }
  // Spine binding (left edge x = cx-10) with raised brass ridge ribs
  for (const ry of [13, 18, 23]) {
    g.box(cx - 11, ry, cz + 9, cx - 10, ry + 1, cz + 13, P.brassBright, 'brass');
  }
  // Right-edge twin wrought-iron clasp hasps wrapping over cream pages!
  for (const cyClasp of [14, 22]) {
    g.box(cx + 8, cyClasp, cz + 10, cx + 11, cyClasp + 1, cz + 14, P.iron, 'iron');
    setSafe(g, cx + 10, cyClasp, cz + 14, P.brassBright, 'brass');
  }
  // Central royal-blue silk ribbon bookmark draping down out of top page edge
  g.box(cx - 1, 23, cz + 14, cx + 1, 27, cz + 14, P.astralSilkBright, 'silk');
  setSafe(g, cx, 22, cz + 14, P.astralSilkBright, 'silk');
  // Twin brass corner protectors on grimoire front cover
  g.box(cx + 7, 23, cz + 14, cx + 9, 25, cz + 14, P.brassBright, 'brass');
  g.box(cx + 7, 10, cz + 14, cx + 9, 12, cz + 14, P.brassBright, 'brass');

  // Twin tall brass-capped parchment scroll tubes rising above yoke (hero silhouette!)
  const drawScrollTube = (tx, yBot, yTop, tz, isOpenTop) => {
    // Tube barrel wrapped in burgundy leather + walnut core
    drawCylinderY(g, tx, yBot, yTop, tz, 5.2, 5.2, (x, y, z) => {
      if (y <= yBot + 2 || y >= yTop - 3) return P.brass(x, y, z);
      if (y === Math.round(lerp(yBot, yTop, 0.5)) || y === Math.round(lerp(yBot, yTop, 0.72))) return P.brassBright(x, y, z);
      return P.burgundyLeather(x, y, z);
    }, 'fur');
    // Override brass collar material explicitly
    for (const ringY of [yBot, yBot + 1, yBot + 2, Math.round(lerp(yBot, yTop, 0.5)), Math.round(lerp(yBot, yTop, 0.72)), yTop - 2, yTop - 1, yTop]) {
      drawCap(g, tx, ringY, tz, 5.55, ringY >= yTop - 2 ? P.brassBright : P.brass, 'brass');
    }
    // Leather retention straps binding tube cleanly into upper walnut pack body
    g.box(tx - 4, 42, tz - 4, tx + 4, 45, tz + 6, P.burgundyDark, 'fur');
    g.box(tx - 4, 28, tz - 4, tx + 4, 31, tz + 6, P.burgundyDark, 'fur');
    if (isOpenTop) {
      // Open-rimmed tube revealing coiled cream parchment scroll + blue silk tie!
      drawCap(g, tx, yTop, tz, 4.6, P.brassDeep, 'brass');
      drawCylinderY(g, tx, yTop + 1, yTop + 5, tz, 3.6, 3.6, (x, y, z) => {
        if (y === yTop + 3) return P.astralSilkBright(x, y, z);
        const dx = x - tx;
        const dz = z - tz;
        const r = Math.hypot(dx, dz);
        return Math.sin(r * 2.1 + Math.atan2(dz, dx)) > 0.25 ? P.parchment(x, y, z) : 0xb8a484;
      }, 'fabric');
      // Blue silk band explicitly tagged 'silk'
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const r = Math.hypot(dx, dz);
          if (r >= 3.2 && r <= 4.1) {
            setSafe(g, tx + dx, yTop + 3, tz + dz, P.astralSilkBright, 'silk');
          }
        }
      }
      // Small crimson wax seal dot on parchment tie front
      setSafe(g, tx, yTop + 3, tz + 4, P.burgundyLeather, 'fur');
    } else {
      // Domed hinged brass scroll endcap + spire finial
      drawCap(g, tx, yTop + 1, tz, 4.8, P.brass, 'brass');
      drawCap(g, tx, yTop + 2, tz, 3.2, P.brassBright, 'brass');
      drawCap(g, tx, yTop + 3, tz, 1.5, P.brassBright, 'brass');
    }
  };
  drawScrollTube(cx - 8, 22, 69, cz - 1, true);
  drawScrollTube(cx + 8, 22, 64, cz - 1, false);

  // Right Flank (+X): Brass-caged glowing sapphire Astral reading lantern!
  // Forged-iron scrolled hanger bracket bolted to upper walnut frame
  g.box(cx + 15, 43, cz - 1, cx + 25, 45, cz + 2, P.iron, 'iron');
  g.box(cx + 16, 38, cz - 1, cx + 19, 43, cz + 2, P.ironDark, 'iron');
  // Lower iron stabilizing bumper arm preventing free float
  g.box(cx + 15, 21, cz - 1, cx + 21, 23, cz + 2, P.ironDark, 'iron');
  const lX = cx + 24;
  const lZ = cz + 1;
  // Flared octagonal brass oil/crystal plinth (y = 19..23)
  drawCylinderY(g, lX, 19, 23, lZ, 4.2, 4.6, P.brass, 'brass');
  // Unobstructed glowing sapphire crystal core (y = 24..34!)
  drawCylinderY(g, lX, 24, 34, lZ, 2.6, 2.1, P.sapphireGlow, 'emissive_rune');
  drawCap(g, lX, 34, lZ, 1.3, 0x9ce2ff, 'emissive_rune');
  // Thin translucent bevelled glass collar rims framing top & bottom of sapphire chamber
  for (const gy of [24, 25, 32, 33]) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 3.0 && d <= 3.7 && Math.abs(dx) < 3.4 && Math.abs(dz) < 3.4) {
          setSafe(g, lX + dx, gy, lZ + dz, P.clearGlass, 'glass');
        }
      }
    }
  }
  // 4 slim brass corner mullions connecting lantern base to domed chimney hood
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rx = Math.round(lX + Math.cos(a) * 4.0);
    const rz = Math.round(lZ + Math.sin(a) * 4.0);
    drawBeam(g, [rx, 23, rz], [rx, 35, rz], 0.55, 0.55, P.brassBright, 'brass');
  }
  // Domed Astral brass lantern roof & vent chimney + bail loop to bracket
  drawCylinderY(g, lX, 35, 37, lZ, 4.8, 3.2, P.brassBright, 'brass');
  drawCylinderY(g, lX, 38, 40, lZ, 2.4, 2.0, P.brass, 'brass');
  drawBeam(g, [lX, 40, lZ - 1], [lX, 43, lZ], 0.65, 0.65, P.iron, 'iron');
  drawBeam(g, [lX, 40, lZ + 1], [lX, 43, lZ], 0.65, 0.65, P.iron, 'iron');

  // Left Flank (-X): Turned inkhorn/quill case + royal-blue silk tassel strap
  g.box(cx - 21, 31, cz - 1, cx - 15, 34, cz + 3, P.burgundyDark, 'fur');
  g.box(cx - 21, 16, cz - 1, cx - 15, 19, cz + 3, P.burgundyDark, 'fur');
  drawCylinderY(g, cx - 22, 14, 38, cz + 1, 2.2, 2.5, (x, y, z) => y >= 35 || y <= 15 ? P.brassBright(x, y, z) : P.walnutXY(x, y, z), 'timber');
  drawCap(g, cx - 22, 37, cz + 1, 2.7, P.brassBright, 'brass');
  drawCap(g, cx - 22, 38, cz + 1, 2.4, P.brass, 'brass');
  drawCap(g, cx - 22, 14, cz + 1, 2.4, P.brass, 'brass');
  // Small navy silk tie tassel hanging off lower case rim
  drawBeam(g, [cx - 22, 14, cz + 3], [cx - 22, 9, cz + 3], 0.9, 1.3, P.astralSilkBright, 'silk');

  // Back (-Z) Astral scholar leather & blue silk-trimmed harness
  drawBackpackHarness(g, cx, cz - 9, {
    strapCol: P.burgundyLeather,
    padCol: P.burgundyDark,
    trimCol: P.astralSilkBright,
    trimMat: 'silk',
    buckleCol: P.brassBright,
    halfSpan: 9,
    topY: 47,
    botY: 9,
    strapBow: 7,
  });

  return finishBackpackProp(id, g, ctx, {
    craftTier: 'v3_mastercraft',
  });
}

/**
 * 6. `gear_ranger_pelts_and_trap_pack` (~0.59m W x 0.43m D x 0.72m H at VS=0.01m)
 * Emerald Bough tracker's fur-wrapped timber-frame pack lashed with a curved
 * bone hunting horn, herbal pouch & forged-iron snare rings.
 */
export function buildRangerPeltsAndTrapPack(ctx = {}) {
  const id = 'gear_ranger_pelts_and_trap_pack';
  const VS = 0.01;
  const g = makePackGrid(72, 82, 54, VS, [
    'timber', 'fur', 'fabric', 'thatch', 'glaze', 'brass', 'foliage', 'forged_metal',
  ]);
  const P = makePackPalettes();
  const cx = 36;
  const cz = 25;

  // External Emerald Bough ash-wood A-frame poles (grounded on iron-shod tips y = 0..2!)
  for (const sx of [-1, 1]) {
    const xBot = cx + sx * 17;
    const xTop = cx + sx * 15;
    // Iron ground ferrule caps (2+ vox thick y = 0..2)
    g.box(xBot - 2, 0, cz - 8, xBot + 2, 2, cz - 4, P.steel, 'forged_metal');
    drawBeam(g, [xBot, 2, cz - 6], [xTop, 70, cz - 6], 1.7, 1.5, P.ashWood, 'timber');
    // Forward bottom wooden kick-shelf runners grounded firmly y = 0..4
    g.box(xBot - 2, 0, cz - 7, xBot + 2, 2, cz + 11, P.walnutZY, 'timber');
    g.box(xBot - 2, 2, cz - 6, xBot + 2, 5, cz + 11, P.ashWood, 'timber');
  }
  // 4 horizontal mortised oak crossbars + rawhide crisscross lashings at joints!
  for (const [cyBar, rBar] of [[4, 1.4], [24, 1.3], [44, 1.3], [58, 1.3]]) {
    const halfW = Math.round(lerp(17, 15, cyBar / 70));
    drawCylinderX(g, cx - halfW - 1, cx + halfW + 1, cyBar, cz - 6, rBar, P.ashWood, 'timber');
    for (const sx of [-1, 1]) {
      const lx = cx + sx * halfW;
      g.box(lx - 2, cyBar - 2, cz - 8, lx + 2, cyBar + 2, cz - 4, P.ropeHemp, 'thatch');
    }
  }
  // Slatted bottom cargo kick-shelf bridging forward runners
  for (let z = cz - 5; z <= cz + 10; z += 3) {
    g.box(cx - 17, 4, z, cx + 17, 5, z + 1, P.ashWood, 'timber');
  }

  // Moss-green waxed-wool main rucksack body resting on timber shelf (y = 6..45)
  for (let y = 6; y <= 45; y += 1) {
    const t = (y - 6) / 39;
    const belly = Math.sin(t * Math.PI) * 1.4;
    const rx = 16.0 + belly - (t > 0.72 ? (t - 0.72) * 4.5 : 0);
    const rz = 8.4 + belly * 0.7;
    drawSuperBodyLayer(g, cx, y, cz + 1, rx, rz, 2.5, (x, py, z) => (py <= 8 || py >= 43) ? P.mossWoolDark(x, py, z) : P.mossWool(x, py, z), 'fabric');
  }
  // Lower leather boot skirt & gusset lacing along sides
  for (let y = 6; y <= 12; y += 1) {
    drawSuperBodyLayer(g, cx, y, cz + 1, 16.4, 8.8, 2.6, P.forestLeather, 'fur');
  }
  // Front (+Z) leather utility pocket flap beneath curved hunting horn
  g.box(cx - 11, 10, cz + 9, cx + 11, 22, cz + 12, P.mossWoolDark, 'fabric');
  g.box(cx - 12, 18, cz + 10, cx + 12, 23, cz + 13, P.forestLeather, 'fur');
  drawStrapBuckle(g, cx, 19, cz + 14, 2, 1, P.brassBright, P.brassDeep, 'brass', 1);
  // Twin vertical bark-leather straps & brass buckles binding wool sack to top pelt roll
  for (const sx of [-1, 1]) {
    const stX = cx + sx * 9;
    g.box(stX - 1, 9, cz + 11, stX + 1, 46, cz + 12, P.forestLeather, 'fur');
    drawStrapBuckle(g, stX, 41, cz + 13, 2, 1, P.brassBright, P.brassDeep, 'brass', 1);
  }

  // Lush wrapped silver-wolf & russet fox fur pelt roll crowning timber frame (y = 45..62)
  const pY = 53;
  const pZ = cz + 1;
  drawCylinderX(g, cx - 22, cx + 22, pY, pZ, 7.6, (x, y, z) => {
    const absDx = Math.abs(x - cx);
    // Subtle rolled wolf-hide whorls on exposed pelt ends
    if (absDx >= 21) {
      const r = Math.hypot(y - pY, z - pZ);
      return Math.sin(r * 1.7 + Math.atan2(z - pZ, y - pY)) > 0.52 ? 0xc2b9a5 : P.forestLeather(x, y, z);
    }
    // Natural dorsal charcoal wolf stripe along crown & warm fox-russet trim draping +Z edge
    const dy = y - pY;
    const dz = z - pZ;
    if (dy > 4.2 && Math.abs(dz) < 3.6) return P.wolfPeltDark(x, y, z);
    if (dz > 4.0 && dy < 2.2) return P.foxFur(x, y, z);
    if (hash3(x, y, z, 67) > 0.72) return P.wolfPeltCream(x, y, z);
    return P.wolfPelt(x, y, z);
  }, 'fur', {
    radiusFn: (x) => {
      const cinch = Math.abs(Math.abs(x - cx) - 10) <= 2.2 ? -1.0 : 0;
      const tuft = Math.sin(x * 0.8) * 0.35;
      return 7.6 + cinch + tuft;
    },
  });
  // Twin leather cinch straps wrapping pelt roll tightly onto ash crossbar
  for (const sx of [-1, 1]) {
    const stX = cx + sx * 10;
    for (let a = 0; a <= 36; a += 1) {
      const ang = (a / 36) * Math.PI * 2;
      const py = Math.round(pY + Math.sin(ang) * 7.2);
      const pz = Math.round(pZ + Math.cos(ang) * 7.2);
      for (let ox = -1; ox <= 1; ox += 1) {
        setSafe(g, stX + ox, py, pz, P.forestLeather, 'fur');
        setSafe(g, stX + ox, py, pz + (Math.cos(ang) >= 0 ? 1 : -1), P.saddleDark, 'fur');
      }
    }
    g.box(stX - 1, 44, pZ - 5, stX + 1, 47, pZ + 6, P.forestLeather, 'fur');
    drawStrapBuckle(g, stX, pY + 2, pZ + 9, 2, 1, P.brassBright, P.brassDeep, 'brass', 1);
  }
  // Organic layered fox-fur mantle fringe (vertical hair tufts with cream under-tips, zero checkerboard!)
  for (let x = cx - 13; x <= cx + 13; x += 1) {
    const tuftH = hash3(x, 0, 17, 73);
    const tailLen = Math.round(2 + (1 - Math.abs(x - cx) / 14) * 3 + Math.sin(x * 0.85) * 1.1);
    for (let y = 46 - tailLen; y <= 46; y += 1) {
      setSafe(g, x, y, cz + 9, P.foxFur, 'fur');
      const isTip = y === 46 - tailLen;
      const col = isTip && tuftH > 0.35 ? P.wolfPeltCream : (tuftH < 0.22 ? 0x7d3b1e : P.foxFur);
      setSafe(g, x, y, cz + 10, col, 'fur');
    }
  }

  // Hero +Z Feature: Sweeping curved ivory-bone hunting horn lashed diagonally across front!
  const hornSegs = 30;
  for (let i = 0; i <= hornSegs; i += 1) {
    const t = i / hornSegs; // 0 = wide flared bell (lower-right), 1 = mouthpiece (upper-left)
    const hx = lerp(cx + 12, cx - 13, t);
    const hy = lerp(28, 39, t) - Math.sin(t * Math.PI) * 9.5;
    const hz = cz + 12.2 + Math.sin(t * Math.PI) * 2.2;
    const rad = lerp(4.2, 1.35, Math.pow(t, 0.72));
    const ir = Math.ceil(rad + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (Math.hypot(dx, dy, dz) <= rad + 0.1) {
            const isMouth = t > 0.90;
            const isLipBand = t < 0.09;
            const mat = (isMouth || isLipBand) ? 'brass' : 'glaze';
            const col = isMouth ? P.brassBright : (isLipBand ? P.brass : P.boneIvory(hx + dx, hy + dy, hz + dz, t));
            setSafe(g, hx + dx, hy + dy, hz + dz, col, mat);
          }
        }
      }
    }
  }
  // Hollow recessed dark horn bell interior at lower-right (t = 0)
  drawEllipsoid(g, cx + 13, 28, cz + 12, 2.2, 2.2, 1.5, P.forestLeather, 'fur');
  // Twin rawhide/hemp cross-lashings pinning bone horn cleanly onto pack straps
  g.box(cx - 8, 28, cz + 9, cx - 6, 35, cz + 15, P.ropeHemp, 'thatch');
  g.box(cx + 6, 22, cz + 9, cx + 8, 29, cz + 15, P.ropeHemp, 'thatch');

  // Right Flank (+X): Olive herbal tracker pouch overflowing with Emerald Bough sprigs!
  g.box(cx + 15, 22, cz - 4, cx + 19, 25, cz + 4, P.forestLeather, 'fur');
  g.box(cx + 15, 11, cz - 4, cx + 19, 14, cz + 4, P.forestLeather, 'fur');
  drawEllipsoid(g, cx + 22, 18, cz + 1, 5.2, 6.2, 5.2, (x, y, z) => y >= 22 ? P.forestLeather(x, y, z) : P.mossWool(x, y, z), 'fabric');
  // Brass drawstring collar grommets
  drawCap(g, cx + 22, 23, cz + 1, 4.1, P.brassBright, 'brass');
  drawCap(g, cx + 22, 24, cz + 1, 3.6, P.forestLeather, 'fur');
  // Lush pine & fern herbal sprigs bursting upward out of herbal pouch (y = 24..38)
  const sprigs = [
    [cx + 22, 24, cz + 1, cx + 25, 38, cz + 3],
    [cx + 21, 24, cz, cx + 19, 36, cz - 3],
    [cx + 23, 24, cz + 2, cx + 26, 35, cz - 2],
    [cx + 21, 24, cz + 2, cx + 22, 37, cz + 5],
    [cx + 22, 24, cz - 1, cx + 24, 34, cz - 4],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of sprigs) {
    drawBeam(g, [x0, y0, z0], [x1, y1, z1], 1.15, 0.75, P.forestSprig, 'foliage', { bendX: 1.0 });
    // Small jagged side leaflet fronds along sprig
    const mx = Math.round(lerp(x0, x1, 0.55));
    const my = Math.round(lerp(y0, y1, 0.55));
    const mz = Math.round(lerp(z0, z1, 0.55));
    setSafe(g, mx + 1, my, mz, P.forestSprig, 'foliage');
    setSafe(g, mx - 1, my + 1, mz, P.forestSprig, 'foliage');
    setSafe(g, mx, my + 1, mz + 1, P.forestSprig, 'foliage');
  }

  // Left Flank (-X): Two heavy forged-iron snare rings + coiled hemp snare line
  // Forged iron hook & leather hanger bolted firmly into left ash frame pole
  g.box(cx - 21, 31, cz - 4, cx - 15, 35, cz + 2, P.forestLeather, 'fur');
  drawBeam(g, [cx - 20, 33, cz + 1], [cx - 24, 31, cz + 1], 1.0, 0.85, P.steel, 'forged_metal');
  // Bumper strap ensuring iron rings anchor solidly at mid-height
  g.box(cx - 22, 21, cz - 2, cx - 16, 24, cz + 2, P.ropeHemp, 'thatch');
  // High-contrast forged charcoal-steel snare rings (crisp against pale backdrops!)
  const snareDarkSteel = () => 0x565e6b;
  const snareEdgeSteel = () => 0x76808f;
  // Outer thick forged-iron snare ring #1 (vertical ZY plane)
  drawConnectedRing3D(g, cx - 23, 24, cz + 1, 6.2, [0, 0, 1], [0, 1, 0], snareDarkSteel, 'forged_metal', 0.85, { segs: 36 });
  // Intersecting slightly tilted forged-iron snare ring #2
  drawConnectedRing3D(g, cx - 25, 21, cz + 3, 5.2, [0.18, 0, 0.98], [0, 1, 0], snareEdgeSteel, 'forged_metal', 0.8, { segs: 32 });
  // Forged steel clasp ring / swivel toggle
  g.box(cx - 24, 29, cz, cx - 21, 32, cz + 2, P.brass, 'brass');
  // Small coiled hemp snare cord tucked onto lower left pole (y = 8..16)
  drawConnectedRing3D(g, cx - 20, 12, cz + 1, 3.6, [0, 0, 1], [0, 1, 0], P.ropeHemp, 'thatch', 0.85, { segs: 24 });
  g.box(cx - 20, 12, cz - 1, cx - 16, 15, cz + 2, P.forestLeather, 'fur');

  // Back (-Z) oiled bark-leather harness anchored cleanly to external ash frame
  drawBackpackHarness(g, cx, cz - 8, {
    strapCol: P.forestLeather,
    padCol: P.saddleDark,
    buckleCol: P.brassBright,
    halfSpan: 9,
    topY: 45,
    botY: 8,
    strapBow: 7,
    drawHandle: false,
  });
  // Timber top frame bar doubles as natural grab handle; add wrapped leather grip!
  drawCylinderX(g, cx - 4, cx + 4, 58, cz - 6, 1.85, P.forestLeather, 'fur');

  return finishBackpackProp(id, g, ctx, {
    craftTier: 'v3_mastercraft',
  });
}

export const PACKS_B_BUILDERS = Object.freeze({
  gear_steppe_falconer_quiver_pack: buildSteppeFalconerQuiverPack,
  gear_scholar_scroll_case_pack: buildScholarScrollCasePack,
  gear_ranger_pelts_and_trap_pack: buildRangerPeltsAndTrapPack,
});
