/**
 * @file src/content/packs/relics_artifacts/treasure_hoards_and_vault_props/hoardsB.js
 * Pure-JS micro-voxel treasure & vault focal setpieces 4-5 (vs = 0.03m):
 *   4. trs_dwarven_mithril_ingot_pallet     (80 x 52 x 64 -> 2.40 x 1.56 x 1.92m)
 *   5. trs_ancient_astral_gemstone_reliquary (60 x 72 x 60 -> 1.80 x 2.16 x 1.80m)
 *
 * Zero external engine imports, zero matte fallbacks, zero static fluids,
 * smooth horizontal glass tinting, strictly 6-connected and grounded minY === 0
 * at both LOD0 and LOD1.
 */

import {
  boxSafe,
  clamp,
  clearBoxSafe,
  drawBeam6,
  drawBullionBar,
  drawCylinderY,
  drawEllipsoid,
  drawOctaGem,
  finishTrs,
  lerp,
  makeTrsGrid,
  makeTrsPalettes,
  setSafe,
} from './hoardsA.js';

// ============================================================================
// 4. trs_dwarven_mithril_ingot_pallet (80 x 52 x 64 -> 2.40 x 1.56 x 1.92m)
// ============================================================================
export function buildDwarvenMithrilIngotPallet(ctx = {}) {
  const P = makeTrsPalettes();
  const DX = 80;
  const DY = 52;
  const DZ = 64;
  const g = makeTrsGrid(DX, DY, DZ, [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal', 'fur', 'glass',
    'iron', 'metal', 'plaster', 'silk', 'timber',
  ]);

  // Grounded stone-and-iron runner base (touches full 80x64 corners at y = 0..1)
  // Three massive dressed-granite runners separated by pry-bar / fork tunnels
  boxSafe(g, 0, 0, 0, 19, 6, DZ - 1, P.graniteXY, 'ashlar');
  boxSafe(g, 30, 0, 0, 49, 6, DZ - 1, P.graniteXY, 'ashlar');
  boxSafe(g, 60, 0, 0, DX - 1, 6, DZ - 1, P.graniteXY, 'ashlar');
  // Continuous shallow stone threshold skirt at y = 0..1 tying outer width/depth cleanly
  boxSafe(g, 0, 0, 0, DX - 1, 1, 3, P.graniteXZ, 'ashlar');
  boxSafe(g, 0, 0, DZ - 4, DX - 1, 1, DZ - 1, P.graniteXZ, 'ashlar');
  // Iron skid-shoes & rivets along runner ends
  for (const [rx0, rx1] of [[0, 19], [30, 49], [60, DX - 1]]) {
    boxSafe(g, rx0, 0, 0, rx1, 2, 1, P.ironBand, 'iron');
    boxSafe(g, rx0, 0, DZ - 2, rx1, 2, DZ - 1, P.ironBand, 'iron');
    boxSafe(g, rx0 + 2, 3, 0, rx0 + 3, 4, 0, P.ironRivet, 'iron');
    boxSafe(g, rx1 - 3, 3, 0, rx1 - 2, 4, 0, P.ironRivet, 'iron');
    boxSafe(g, rx0 + 2, 3, DZ - 1, rx0 + 3, 4, DZ - 1, P.ironRivet, 'iron');
    boxSafe(g, rx1 - 3, 3, DZ - 1, rx1 - 2, 4, DZ - 1, P.ironRivet, 'iron');
  }

  // Heavy cross-bolted oak & dark-iron pallet deck (y = 7..11)
  boxSafe(g, 0, 7, 0, DX - 1, 10, DZ - 1, P.oakPalletXZ, 'timber');
  // Perimeter riveted iron banding
  boxSafe(g, 0, 7, 0, DX - 1, 11, 2, P.ironBand, 'iron');
  boxSafe(g, 0, 7, DZ - 3, DX - 1, 11, DZ - 1, P.ironBand, 'iron');
  boxSafe(g, 0, 7, 0, 2, 11, DZ - 1, P.ironBand, 'iron');
  boxSafe(g, DX - 3, 7, 0, DX - 1, 11, DZ - 1, P.ironBand, 'iron');
  // Plank seams & recessed cross-tie iron straps
  for (let z = 10; z < DZ - 8; z += 12) {
    boxSafe(g, 3, 10, z, DX - 4, 10, z, P.oakDark, 'timber');
  }
  for (const sx of [20, 39, 59]) {
    boxSafe(g, sx, 10, 0, sx + 1, 11, DZ - 1, P.forgedBlade, 'forged_metal');
  }
  // Heavy octagonal brass corner bumpers & dwarven bolt heads
  for (const [cx, cz] of [[0, 0], [DX - 6, 0], [0, DZ - 6], [DX - 6, DZ - 6]]) {
    boxSafe(g, cx, 7, cz, cx + 5, 12, cz + 5, P.brassTrim, 'brass');
    boxSafe(g, cx + 1, 12, cz + 1, cx + 4, 13, cz + 4, P.goldBright, 'brass');
  }
  // Dwarven chevron rune plate centered on front/rear deck aprons
  for (const zf of [0, DZ - 1]) {
    boxSafe(g, 33, 8, zf, 46, 10, zf, P.bronzeCast, 'brass');
    boxSafe(g, 36, 9, zf, 43, 9, zf, P.amberFlame, 'emissive_rune');
  }
  // Iron lifting shackles mounted at left/right sides
  for (const sx of [0, DX - 1]) {
    boxSafe(g, sx, 8, 12, sx, 10, 18, P.ironRivet, 'iron');
    boxSafe(g, sx, 8, 45, sx, 10, 51, P.ironRivet, 'iron');
  }

  // Royal-blue and crimson vault felt runner pads inset flush into pallet top (2 vox thick for LOD1)
  boxSafe(g, 6, 10, 8, 37, 11, 41, P.velvetNavy, 'silk');
  boxSafe(g, 42, 10, 8, 72, 11, 41, P.velvetCrimson, 'silk');

  // LEFT PYRAMID: Gleaming Silver-Blue Mithril Bullion Ingots (alternating cross-courses)
  const buildIngotPyramid = (ox, oz, baseY, col, mat) => {
    const layers = [
      { cols: 3, rows: 4, w: 9, d: 6, h: 4, alongZ: false, gap: 1 },
      { cols: 3, rows: 3, w: 6, d: 9, h: 4, alongZ: true, gap: 1 },
      { cols: 2, rows: 3, w: 9, d: 6, h: 4, alongZ: false, gap: 1 },
      { cols: 2, rows: 2, w: 6, d: 9, h: 4, alongZ: true, gap: 1 },
      { cols: 1, rows: 2, w: 9, d: 6, h: 4, alongZ: false, gap: 1 },
    ];
    let curY = baseY;
    for (const L of layers) {
      const totalW = L.cols * L.w + (L.cols - 1) * L.gap;
      const totalD = L.rows * L.d + (L.rows - 1) * L.gap;
      const startX = ox - Math.floor(totalW * 0.5);
      const startZ = oz - Math.floor(totalD * 0.5);
      for (let r = 0; r < L.rows; r += 1) {
        for (let c = 0; c < L.cols; c += 1) {
          const bx = startX + c * (L.w + L.gap) + Math.floor(L.w * 0.5);
          const bz = startZ + r * (L.d + L.gap) + Math.floor(L.d * 0.5);
          drawBullionBar(g, bx, curY, bz, L.w, L.d, L.h, col, mat, L.alongZ);
        }
      }
      curY += L.h;
    }
    // Capstone gleaming single ingot
    drawBullionBar(g, ox, curY, oz, 10, 6, 4, col, mat, false);
  };

  buildIngotPyramid(22, 24, 12, P.mithrilBar, 'metal');
  // RIGHT PYRAMID: Gleaming Golden Bullion Ingots
  buildIngotPyramid(56, 24, 12, P.goldBullion, 'brass');

  // Loose showcase ingots fanned near front edge (for storytelling & depth)
  drawBullionBar(g, 19, 11, 50, 10, 5, 4, P.mithrilEdge, 'metal', false);
  drawBullionBar(g, 56, 11, 50, 10, 5, 4, P.goldBullion, 'brass', true);
  drawBullionBar(g, 64, 11, 47, 9, 5, 4, P.goldBright, 'brass', false);

  // CENTER-FRONT FEATURE: Heavy Cast Bronze Guild Stamp resting on leather die pad
  boxSafe(g, 33, 11, 43, 47, 13, 56, P.leatherPad, 'fur');
  boxSafe(g, 34, 13, 44, 46, 13, 55, P.velvetCrimson, 'silk');
  // Bronze octagonal die base + flared guild seal flange
  drawCylinderY(g, 40, 14, 16, 49, 4.5, 4.2, P.bronzeCast, 'brass');
  drawCylinderY(g, 40, 17, 21, 49, 3.0, 2.2, P.bronzeDark, 'brass');
  drawCylinderY(g, 40, 22, 23, 49, 2.6, 2.6, P.goldBright, 'brass');
  // Turned oak grip with sturdy symmetric flared knob (clean at LOD0 & LOD1)
  drawCylinderY(g, 40, 24, 29, 49, 2.0, 2.4, P.oakPalletXY, 'timber');
  boxSafe(g, 38, 30, 47, 42, 32, 51, P.oakPalletXY, 'timber');
  boxSafe(g, 39, 33, 48, 41, 33, 50, P.goldBright, 'brass');

  // LEFT-FRONT: Iron-bound Dwarven Assay Box & Folded Tally Parchment
  boxSafe(g, 6, 11, 43, 15, 16, 56, P.oakDark, 'timber');
  boxSafe(g, 6, 11, 43, 15, 12, 56, P.ironBand, 'iron');
  boxSafe(g, 9, 14, 56, 12, 16, 57, P.brassTrim, 'brass');
  // Folded cream assay tally sheet resting solidly on top of box (2 vox thick so plaster survives LOD1)
  boxSafe(g, 7, 17, 45, 14, 18, 54, P.parchment, 'plaster');
  boxSafe(g, 10, 19, 49, 12, 19, 51, P.waxSeal, 'silk');

  // REAR-RIGHT: Heavy Bolted Iron Stanchion + Caged Amber Vault Lantern (touches exact y = 51 -> 1.56m!)
  const lx = 73;
  const lz = 44;
  // Grounded forged base plate bolted to pallet deck
  boxSafe(g, lx - 3, 11, lz - 3, lx + 3, 14, lz + 3, P.ironBand, 'iron');
  boxSafe(g, lx - 2, 15, lz - 2, lx + 2, 46, lz + 2, P.forgedBlade, 'forged_metal');
  // Horizontal iron gantry arm supporting lantern hood cleanly from side
  boxSafe(g, lx - 10, 44, lz - 2, lx + 2, 47, lz + 2, P.ironBand, 'iron');
  boxSafe(g, lx - 8, 41, lz - 1, lx - 2, 44, lz + 1, P.forgedBlade, 'forged_metal');
  // Brass top finial atop stanchion reaching exact y = 51
  boxSafe(g, lx - 2, 47, lz - 2, lx + 2, 49, lz + 2, P.brassTrim, 'brass');
  boxSafe(g, lx - 1, 50, lz - 1, lx + 1, 51, lz + 1, P.goldBright, 'brass');

  // Hanging caged octagonal amber vault lantern (6-connected solidly under arm at lx-9)
  const hx = lx - 9;
  const hz = lz;
  // Lantern neck collar & stepped peaked brass pyramid hood
  boxSafe(g, hx - 2, 42, hz - 2, hx + 2, 44, hz + 2, P.brassTrim, 'brass');
  boxSafe(g, hx - 3, 41, hz - 3, hx + 3, 41, hz + 3, P.goldBright, 'brass');
  boxSafe(g, hx - 4, 39, hz - 4, hx + 4, 40, hz + 4, P.bronzeCast, 'brass');
  // Glowing amber rune core seated on brass sump dish & bridged to hood (3x10x3 for LOD0/LOD1)
  boxSafe(g, hx - 1, 29, hz - 1, hx + 1, 38, hz + 1, P.amberFlame, 'emissive_rune');
  // Smooth warm translucent glass panels around core
  for (let y = 30; y <= 38; y += 1) {
    for (let i = -3; i <= 3; i += 1) {
      setSafe(g, hx + i, y, hz - 3, P.glassLanternWarm, 'glass');
      setSafe(g, hx + i, y, hz + 3, P.glassLanternWarm, 'glass');
      setSafe(g, hx - 3, y, hz + i, P.glassLanternWarm, 'glass');
      setSafe(g, hx + 3, y, hz + i, P.glassLanternWarm, 'glass');
    }
  }
  // 4 forged corner guard bars + bottom brass sump dish
  for (const sx of [-3, 3]) {
    for (const sz of [-3, 3]) {
      boxSafe(g, hx + sx, 29, hz + sz, hx + sx, 39, hz + sz, P.ironBand, 'iron');
    }
  }
  boxSafe(g, hx - 4, 28, hz - 4, hx + 4, 29, hz + 4, P.bronzeDark, 'brass');
  boxSafe(g, hx - 2, 26, hz - 2, hx + 2, 27, hz + 2, P.ironBand, 'iron');

  return finishTrs('trs_dwarven_mithril_ingot_pallet', g, ctx, {
    forbidStaticWater: true,
    polityId: 'commonwealth_copperanvil',
    subBiome: 'copper_uplands',
  });
}

// ============================================================================
// 5. trs_ancient_astral_gemstone_reliquary (60 x 72 x 60 -> 1.80 x 2.16 x 1.80m)
// ============================================================================
export function buildAncientAstralGemstoneReliquary(ctx = {}) {
  const P = makeTrsPalettes();
  const DX = 60;
  const DY = 72;
  const DZ = 60;
  const g = makeTrsGrid(DX, DY, DZ, [
    'ashlar', 'brass', 'emissive_rune', 'glass', 'glaze', 'iron',
    'silk', 'stone',
  ]);

  const cx = 30;
  const cz = 30;

  // Stepped circular obsidian & gilded-brass sanctum plinth (touches full 60x60 at y=0..1)
  for (let z = 0; z < DZ; z += 1) {
    for (let x = 0; x < DX; x += 1) {
      const dx = x - 29.5;
      const dz = z - 29.5;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const spoke = Math.abs(Math.sin(ang * 4)) < 0.085;
      // Tier 1 (base disc + beveled rim touching full 60x60 edges)
      if (r <= 29.8) {
        const isRim = r >= 27.6;
        const isGlow = Math.abs(r - 24.5) < 0.7;
        for (let y = 0; y <= 4; y += 1) {
          if (y === 4 && r > 28.8) continue;
          const col = (y === 4 && isGlow) ? P.astralRingGlow : (y === 4 && spoke && r > 17) ? P.brassTrim : isRim ? P.obsidianLip : P.obsidianXZ;
          const mat = (y === 4 && isGlow) ? 'emissive_rune' : (y === 4 && spoke && r > 17) ? 'brass' : isRim ? 'stone' : 'ashlar';
          setSafe(g, x, y, z, col, mat);
        }
      }
      // Tier 2 circular platform (y = 5..10)
      if (r <= 22.8) {
        const isBrassRing = Math.abs(r - 21.8) < 1.1;
        const isRuneGroove = Math.abs(r - 17.5) < 0.65;
        for (let y = 5; y <= 10; y += 1) {
          const col = (y === 10 && isRuneGroove) ? P.astralRingGlow : (isBrassRing && y >= 9) ? P.goldBright : (y === 10 && spoke && r > 12) ? P.brassTrim : P.obsidianXY;
          const mat = (y === 10 && isRuneGroove) ? 'emissive_rune' : ((isBrassRing && y >= 9) || (y === 10 && spoke && r > 12)) ? 'brass' : 'ashlar';
          setSafe(g, x, y, z, col, mat);
        }
      }
      // Tier 3 central altar drum (y = 11..16)
      if (r <= 14.2) {
        const isGoldBand = r >= 12.8;
        const isIndigo = r <= 10.6;
        for (let y = 11; y <= 16; y += 1) {
          let col = P.obsidianXY;
          let mat = 'ashlar';
          if (isGoldBand && (y === 11 || y === 16)) { col = P.goldBright; mat = 'brass'; }
          else if (y === 16 && isIndigo) { col = P.velvetIndigo; mat = 'silk'; }
          setSafe(g, x, y, z, col, mat);
        }
      }
    }
  }
  // 4 cardinal base curb buttresses touching exact x=0, x=59, z=0, z=59 (0% bounds drift)
  boxSafe(g, 0, 0, 26, 4, 5, 33, P.obsidianLip, 'stone');
  boxSafe(g, DX - 5, 0, 26, DX - 1, 5, 33, P.obsidianLip, 'stone');
  boxSafe(g, 26, 0, 0, 33, 5, 4, P.obsidianLip, 'stone');
  boxSafe(g, 26, 0, DZ - 5, 33, 5, DZ - 1, P.obsidianLip, 'stone');
  boxSafe(g, 1, 5, 27, 4, 6, 32, P.brassTrim, 'brass');
  boxSafe(g, DX - 5, 5, 27, DX - 2, 6, 32, P.brassTrim, 'brass');
  boxSafe(g, 27, 5, 1, 32, 6, 4, P.brassTrim, 'brass');
  boxSafe(g, 27, 5, DZ - 5, 32, 6, DZ - 2, P.brassTrim, 'brass');

  // Central gilded chalice pedestal & dark iron collar supporting crystal heart
  drawCylinderY(g, cx, 17, 22, cz, 8.2, 6.4, P.obsidianXY, 'ashlar');
  drawCylinderY(g, cx, 21, 22, cz, 8.4, 8.4, P.brassTrim, 'brass');
  drawCylinderY(g, cx, 23, 27, cz, 6.0, 9.2, P.ironBand, 'iron');
  drawCylinderY(g, cx, 26, 27, cz, 9.8, 10.2, P.goldBright, 'brass');

  // 4 Sweeping curved gilded-brass & obsidian lotus claws cradling the astral crystal
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    for (let s = 0; s <= 18; s += 1) {
      const t = s / 18;
      const rr = lerp(11.0, 14.0, Math.sin(t * Math.PI * 0.85)) - (t > 0.78 ? (t - 0.78) * 6.0 : 0);
      const yy = lerp(16, 44, t);
      const px = cx + ux * rr;
      const pz = cz + uz * rr;
      drawEllipsoid(g, px, yy, pz, 1.45, 1.35, 1.45, t > 0.25 ? P.goldBright : P.obsidianLip, t > 0.25 ? 'brass' : 'ashlar');
    }
    // Delicate glowing cyan-gold claw-tip jewel seated flush on claw end
    setSafe(g, cx + ux * 12.2, 44, cz + uz * 12.2, P.astralRingGlow, 'emissive_rune');
    // Inner supporting prong seated firmly into the crystal lower waist
    drawBeam6(
      g,
      [cx + ux * 11, 27, cz + uz * 11],
      [cx + ux * 5.2, 34, cz + uz * 5.2],
      1.1,
      0.9,
      P.brassTrim,
      'brass'
    );
  }

  // Tilted concentric brass ARMILLARY HALO RING bridged solidly onto E/W lotus claws (6-connected!)
  const ringR = 14.8;
  for (let a = 0; a < 96; a += 1) {
    const ang = (a / 96) * Math.PI * 2;
    const rx = Math.cos(ang) * ringR;
    const ryLocal = Math.sin(ang) * ringR;
    // Tilt 26 deg around X axis so it frames the crystal dynamically in 3/4 view!
    const px = cx + rx;
    const py = 44 + ryLocal * Math.cos(0.45);
    const pz = cz + ryLocal * Math.sin(0.45);
    drawEllipsoid(g, px, py, pz, 1.0, 1.0, 1.0, (a % 12 === 0) ? P.goldBright : P.brassTrim, 'brass');
  }
  // Sturdy horizontal brass axle stubs anchoring ring E/W cleanly into outer claw tips
  drawBeam6(g, [cx - 14.5, 44, cz], [cx - 11.2, 44, cz], 1.2, 1.1, P.goldBright, 'brass');
  drawBeam6(g, [cx + 11.2, 44, cz], [cx + 14.5, 44, cz], 1.1, 1.2, P.goldBright, 'brass');

  // GIANT FACETED VIOLET-CYAN ASTRAL CRYSTAL HEART (y = 25..66)
  // Double-terminated hexagonal bipyramid with crisp ridge facets
  const cBot = 25;
  const cWaist = 44;
  const cTop = 66;
  for (let y = cBot; y <= cTop; y += 1) {
    const t = (y - cBot) / (cTop - cBot);
    const maxR = y <= cWaist
      ? lerp(2.2, 9.6, Math.pow((y - cBot) / (cWaist - cBot), 0.78))
      : lerp(9.6, 1.4, Math.pow((y - cWaist) / (cTop - cWaist), 1.05));
    const ir = Math.ceil(maxR + 1.2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ang = Math.atan2(dz, dx);
        // Hexagonal facet metric
        const sector = ((ang + Math.PI) % (Math.PI / 3)) - (Math.PI / 6);
        const hexDist = Math.hypot(dx, dz) * Math.cos(sector);
        if (hexDist <= maxR) {
          setSafe(g, cx + dx, y, cz + dz, (ax, ay, az) => P.astralCrystal(ax, ay, az, t), 'emissive_rune');
        }
      }
    }
  }
  // Clean smooth translucent crystal prism facet ribs along hexagonal corners (zero stippling!)
  for (let y = 36; y <= 52; y += 1) {
    const maxR = y <= cWaist
      ? lerp(2.2, 9.6, Math.pow((y - cBot) / (cWaist - cBot), 0.78))
      : lerp(9.6, 1.4, Math.pow((y - cWaist) / (cTop - cWaist), 1.05));
    const r = maxR + 0.55;
    for (let k = 0; k < 6; k += 1) {
      const ang = (k / 6) * Math.PI * 2 + Math.PI / 6;
      const gx = Math.round(cx + Math.cos(ang) * r);
      const gz = Math.round(cz + Math.sin(ang) * r);
      setSafe(g, gx, y, gz, P.glassVioletSheen, 'glass');
    }
  }
  // Crown star-finial brass tip reaching exact y = 71 (2.16m!)
  drawCylinderY(g, cx, 65, 68, cz, 2.2, 1.4, P.goldBright, 'brass');
  boxSafe(g, cx - 1, 68, cz - 1, cx + 1, 71, cz + 1, P.goldBright, 'brass');
  boxSafe(g, cx - 3, 69, cz, cx + 3, 69, cz, P.goldBright, 'brass');
  boxSafe(g, cx, 69, cz - 3, cx, 69, cz + 3, P.goldBright, 'brass');

  // 4 Smaller Diagonal Corner Jewel Pedestals (NE ruby, NW emerald, SE sapphire, SW citrine)
  const satellites = [
    [16, 16, P.ruby, P.velvetCrimson],
    [44, 16, P.emerald, P.velvetIndigo],
    [16, 44, P.sapphire, P.velvetNavy],
    [44, 44, P.citrine, P.velvetPlum],
  ];
  for (const [px, pz, gemCol, silkCol] of satellites) {
    // Fluted mini obsidian column grounded into Tier 1/2 circular sanctum plinth
    drawCylinderY(g, px, 4, 19, pz, 4.0, 2.8, P.obsidianXY, 'ashlar');
    drawCylinderY(g, px, 10, 11, pz, 3.8, 3.8, P.brassTrim, 'brass');
    drawCylinderY(g, px, 18, 19, pz, 3.5, 4.0, P.goldBright, 'brass');
    // Royal silk cushion cuff atop pedestal
    drawCylinderY(g, px, 20, 21, pz, 3.2, 2.8, silkCol, 'silk');
    // Trimmed 4-prong gilded brass jewel setting so faceted gems sparkle boldly above
    for (const [ox, oz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      boxSafe(g, px + ox, 20, pz + oz, px + ox, 23, pz + oz, P.goldBright, 'brass');
    }
    // Oversized faceted jewel orb (2x2x2+ survives LOD1 cleanly)
    drawOctaGem(g, px, 25, pz, 3.1, 3.9, 3.1, gemCol, 'glaze');
    // Crisp smooth glass crown facet shimmer (2 vox thick at cap for LOD1 glass visibility)
    boxSafe(g, px - 1, 28, pz - 1, px + 1, 28, pz + 1, P.glassSkyFlat, 'glass');
  }

  return finishTrs('trs_ancient_astral_gemstone_reliquary', g, ctx, {
    forbidStaticWater: true,
    polityId: 'neutral_astral_monastic_order',
    subBiome: 'underdark_mycelium_cavern',
  });
}

export const TREASURE_HOARDS_B_BUILDERS = Object.freeze({
  trs_dwarven_mithril_ingot_pallet: buildDwarvenMithrilIngotPallet,
  trs_ancient_astral_gemstone_reliquary: buildAncientAstralGemstoneReliquary,
});
