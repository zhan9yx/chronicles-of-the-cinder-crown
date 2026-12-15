/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/mastercraftPart2.js
 * Session 2 Wave 12 Carbon-05 V3 Mastercraft Part 2/2 (16 entries -> Full-Pack 32/32 Completion):
 * - 8 Redrock Canyon Hoodoos, Slot Gorges, Stepped Mesas, Dry Washes, Cliff Brambles & Fault Strata
 * - 8 Volcanic Hexagonal Basalt Columns, Sulfur Fumaroles, Scoria Fissures, Pahoehoe Flows, Mud Pots & Skylights
 *
 * Strict hygiene:
 * - Zero smooth Three.js primitives or smooth geometry tokens
 * - Zero middle-dot characters, zero Unicode emoji, zero external IP names
 * - 100% zero-diff preservation of `mastercraftPart1.js`
 * - 100% 6-connected grounded single-component landforms (`0 DISCONNECTED`)
 */

import { finish, grid, lathe, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

const EMISSIVE = 'emissive_glass';

function duneSand(baseHex, crestHex) {
  const a = paint('tile', baseHex);
  const b = paint('plaster', crestHex);
  return (x, y, z) => {
    const ripple = Math.sin(x * 0.21 + z * 0.15 + Math.sin(z * 0.08) * 1.5);
    return ripple > 0.16 ? b(x, y, z) : a(x, y, z);
  };
}

function canyonStrata(paletteHexes, bandHeight = 6) {
  const shaders = paletteHexes.map((hex, i) => paint(i % 2 === 0 ? 'ashlar' : 'plaster', hex));
  return (x, y, z) => {
    const warp = Math.round(Math.sin(x * 0.065 + z * 0.05) * 2.2 + Math.cos(z * 0.08) * 1.4);
    const idx = Math.abs(Math.floor((y + warp) / bandHeight)) % shaders.length;
    return shaders[idx](x, y, z);
  };
}

function pruneSingleComponent(g) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Uint32Array(total);
  let compId = 0;
  let bestId = 0;
  let bestCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (!cells[i] || comp[i]) continue;
    compId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = compId;
    queue[tail++] = i;
    while (head < tail) {
      const cur = queue[head++];
      const x = cur % X;
      const y = (cur / S) | 0;
      const z = ((cur / X) | 0) % Z;
      if (x > 0) {
        const n = cur - 1;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (x + 1 < X) {
        const n = cur + 1;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = cur - X;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (z + 1 < Z) {
        const n = cur + X;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = cur - S;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (y + 1 < Y) {
        const n = cur + S;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = compId;
    }
  }

  if (compId > 1) {
    for (let i = 0; i < total; i += 1) {
      if (cells[i] && comp[i] !== bestId) {
        cells[i] = 0;
      }
    }
  }
}

function finalizeLandform(id, g, ctx) {
  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

function sweepOrganicSpan(g, pts, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0, z0, rx0, ry0, rz0] = pts[i - 1];
    const [x1, y1, z1, rx1, ry1, rz1] = pts[i];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t,
        z0 + (z1 - z0) * t,
        rx0 + (rx1 - rx0) * t,
        ry0 + (ry1 - ry0) * t,
        rz0 + (rz1 - rz0) * t,
        color,
        mat
      );
    }
  }
}

function stampHexPrism(g, cx, cz, y0, y1, radius, bodyPaint, capPaint, edgePaint) {
  const rCeil = Math.ceil(radius + 1);
  for (let y = y0; y <= y1; y += 1) {
    const isTop = y >= y1 - 1;
    const isJoint = y > y0 + 4 && (y - y0) % 14 === 0;
    const rEff = isTop ? radius * 0.92 : isJoint ? radius * 0.95 : radius;
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      for (let dz = -rCeil; dz <= rCeil; dz += 1) {
        const hexDist = Math.max(Math.abs(dx), (Math.abs(dx) + Math.abs(dz) * 1.732) * 0.5);
        if (hexDist > rEff) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        const fn = isTop ? capPaint : hexDist > rEff - 1.15 ? edgePaint : bodyPaint;
        g.set(px, y, pz, fn(px, y, pz));
      }
    }
  }
}

const S = {
  sandGold: duneSand(0xd9a85b, 0xf0ca86),
  sandTan: paint('plaster', 0xc2986b),
  gravelGrey: paint('ashlar', 0x857e73),
  cobbleWarm: paint('ashlar', 0xa69076),
  redClay: paint('plaster', 0x993820),
  redClayCrack: paint('ashlar', 0x4f1c12),
  redrockDeep: paint('ashlar', 0x6e2316),
  redrockRust: paint('ashlar', 0xa63f24),
  redrockVermilion: paint('plaster', 0xcc5630),
  ochreGold: paint('plaster', 0xd98a3c),
  sandstoneBuff: paint('ashlar', 0xe8b46b),
  calicheCream: paint('ashlar', 0xf2d9a6),
  purpleShale: paint('plaster', 0x63434d),
  ironband: paint('ashlar', 0x472319),

  driftwood: paint('timber', 0x7d654d),
  driftwoodBleached: paint('timber', 0xb8a993),
  brambleBark: paint('timber', 0x5c432c),
  scrubOlive: paint('thatch', 0x537539),
  scrubSage: paint('thatch', 0x769656),
  succulentTeal: paint('glaze', 0x4f8a73),
  thornIvory: paint('ashlar', 0xeae5d9),
  bloomGold: paint('glaze', 0xf5c433),
  bloomRose: paint('glaze', 0xe8567f),

  scoriaBlack: paint('ashlar', 0x1c1b1f),
  scoriaCharcoal: paint('plaster', 0x2e2d33),
  basaltDark: paint('ashlar', 0x242830),
  basaltMid: paint('ashlar', 0x393f4a),
  basaltEdge: paint('ashlar', 0x565f70),
  obsidianSatin: paint('glaze', 0x161824),
  obsidianBronze: paint('metal', 0x3b3330),
  ashSilver: paint('plaster', 0x8c8e96),
  ashDark: paint('plaster', 0x595b63),
  sinterPale: paint('ashlar', 0xcfc8b8),
  mudLead: paint('glaze', 0x4a4540),
  mudBlister: paint('glaze', 0x787068),
  charcoalBark: paint('timber', 0x1f1d20),
  ashCrustedBark: paint('plaster', 0x787980),

  sulfurCrust: paint('plaster', 0xb59f22),
  sulfurBright: paint('glaze', 0xf2db29),
  sulfurLemon: paint('glaze', 0xfcf28b),
  steamWhite: paint('plaster', 0xe6e9ed),
  steamWarm: paint('plaster', 0xcbd0d6),

  fireMossCrimson: paint('thatch', 0xc93818),
  fireMossOrange: paint('thatch', 0xe8681e),
  fireMossGold: paint('thatch', 0xf5ad27),
  fireMossOlive: paint('thatch', 0x5d782b),

  lavaCore: paint('glaze', 0xfff078),
  lavaOrange: paint('glaze', 0xf76b19),
  emberRed: paint('glaze', 0xbd2415),
};

// ============================================================================
// 1. `c10_dsv_layered_sandstone_hoodoo` (层叠蘑菇砂岩 — `0.036m`)
// ============================================================================

function buildLayeredSandstoneHoodooV3(id, ctx) {
  const g = grid(126, 124, 122, 0.036);
  const strata = canyonStrata([0x4a2419, 0x63434d, 0xa63f24, 0xcc5630, 0xd98a3c, 0xe8b46b, 0xf2d9a6], 5);

  // Rippled desert sand & redrock talus pediment (y = 0..15)
  for (let z = 6; z <= 115; z += 1) {
    for (let x = 6; x <= 119; x += 1) {
      const nx = (x - 62) / 56;
      const nz = (z - 60) / 54;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 13 + Math.sin(x * 0.14 + z * 0.11) * 1.5));
      g.box(x, 0, z, x, h, z, d < 0.62 ? strata : S.sandGold);
    }
  }

  // Main towering mushroom hoodoo (cx = 54, cz = 58, y = 10..118):
  // Wide ironstone pedestal -> wind-scoured narrow purple-shale neck -> wide overhanging banded caprock!
  for (let y = 10; y <= 118; y += 1) {
    let rx;
    let rz;
    if (y < 34) {
      const t = (y - 10) / 24;
      rx = 28 - t * 14;
      rz = 25 - t * 12;
    } else if (y < 66) {
      const t = (y - 34) / 32;
      const pinch = Math.sin(t * Math.PI);
      rx = 14 - pinch * 4.2 + Math.sin(y * 0.45) * 1.1;
      rz = 13 - pinch * 3.8 + Math.cos(y * 0.42) * 1.0;
    } else if (y < 104) {
      const t = (y - 66) / 38;
      const umbrella = Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.82);
      rx = 15 + umbrella * 21 + Math.sin(y * 0.55) * 1.6;
      rz = 14 + umbrella * 18 + Math.cos(y * 0.52) * 1.5;
    } else {
      const t = (y - 104) / 14;
      rx = 24 * (1 - t * 0.52);
      rz = 21 * (1 - t * 0.52);
    }

    const cx = 54 + Math.round(Math.sin(y * 0.05) * 2.5);
    const cz = 58 + Math.round(Math.cos(y * 0.045) * 2.0);
    const rMaxX = Math.ceil(rx + 2);
    const rMaxZ = Math.ceil(rz + 2);
    const layerPaint =
      y >= 110 ? S.calicheCream : (y >= 34 && y < 64) ? S.purpleShale : strata;

    for (let dz = -rMaxZ; dz <= rMaxZ; dz += 1) {
      for (let dx = -rMaxX; dx <= rMaxX; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const lobe = 1 + 0.09 * Math.sin(ang * 5 + y * 0.08) + 0.05 * Math.cos(ang * 3);
        if (Math.hypot(dx / (rx * lobe), dz / (rz * lobe)) <= 1.0) {
          g.set(cx + dx, y, cz + dz, layerPaint(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // Secondary companion hoodoo pinnacle on SE bedrock shelf (cx = 92, cz = 74, y = 9..64)
  for (let y = 9; y <= 64; y += 1) {
    const neck = y > 24 && y < 42 ? -3.2 : y >= 42 ? 4.5 * Math.sin(((y - 42) / 22) * Math.PI) : 0;
    const r = Math.max(4.5, 13 - (y - 9) * 0.1 + neck);
    g.ellipsoid(92, y, 74, r * 1.1, 1.0, r * 0.95, y > 56 ? S.calicheCream : strata);
  }

  // Fallen caprock slabs & desert scrub tufts at base
  g.ellipsoid(30, 13, 84, 9, 5, 7, S.redrockRust);
  g.ellipsoid(74, 13, 34, 8, 4.5, 6, S.scrubOlive);
  g.ellipsoid(38, 12, 38, 7, 4, 6, S.scrubSage);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 2. `c10_dsv_redrock_slot_skyline` (红岩一线狭谷 — `0.038m`)
// ============================================================================

function buildRedrockSlotSkylineV3(id, ctx) {
  const g = grid(134, 122, 128, 0.038);
  const strata = canyonStrata([0x3b221c, 0x7d2918, 0xa63f24, 0xcc5630, 0xd98a3c, 0xe8b46b], 6);

  // Continuous canyon gravel & golden sand floor bed (y = 0..10)
  for (let z = 5; z <= 122; z += 1) {
    for (let x = 6; x <= 127; x += 1) {
      const floorH = 6 + Math.round(Math.sin(z * 0.09) * 1.5);
      g.box(x, 0, z, x, floorH, z, (x + z) % 9 === 0 ? S.gravelGrey : S.sandGold);
    }
  }

  // Twin undulating wave-sculpted slot canyon walls closing inward overhead to frame a narrow sky ribbon!
  for (let z = 6; z <= 121; z += 1) {
    const slotCenter = 67 + Math.sin(z * 0.058) * 11;
    const wallTopW = 115 - Math.round(Math.abs(z - 64) * 0.16 + Math.sin(z * 0.11) * 3);
    const wallTopE = 118 - Math.round(Math.abs(z - 60) * 0.15 + Math.cos(z * 0.1) * 3);

    for (let y = 6; y <= Math.max(wallTopW, wallTopE); y += 1) {
      // Undulating flash-flood wave ribs bulge inward most strongly at y ~ 68..96 ("一线天" pinch)
      const pinch = Math.sin((y / 118) * Math.PI * 0.92) * 7.5;
      const waveW = Math.sin(z * 0.09 + y * 0.085) * 4.2;
      const waveE = Math.cos(z * 0.085 - y * 0.08) * 4.2;
      const halfGap = Math.max(4.5, 13.5 - pinch);

      const westInner = Math.round(slotCenter - halfGap + waveW);
      const eastInner = Math.round(slotCenter + halfGap + waveE);
      const westOuter = 8 + Math.round((y / 120) * 8 + Math.sin(z * 0.06) * 2);
      const eastOuter = 125 - Math.round((y / 120) * 8 + Math.cos(z * 0.06) * 2);

      if (y <= wallTopW && westOuter <= westInner) {
        const fnW = y >= wallTopW - 3 ? S.calicheCream : strata;
        g.box(westOuter, y, z, westInner, y, z, fnW);
      }
      if (y <= wallTopE && eastInner <= eastOuter) {
        const fnE = y >= wallTopE - 3 ? S.calicheCream : strata;
        g.box(eastInner, y, z, eastOuter, y, z, fnE);
      }
    }
  }

  // Rounded flash-flood river boulders & sunbeam-lit sandbars inside the slot floor
  g.ellipsoid(63, 9, 34, 6, 4, 5, S.cobbleWarm);
  g.ellipsoid(72, 9, 88, 6.5, 4.5, 5.5, S.gravelGrey);
  g.ellipsoid(18, 12, 114, 7, 5, 6, S.scrubOlive);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 3. `c10_dsv_ochre_stepped_mesa_rock` (赭石阶梯台岩 — `0.038m`)
// ============================================================================

function buildOchreSteppedMesaRockV3(id, ctx) {
  const g = grid(142, 104, 132, 0.038);
  const cx = 71;
  const cz = 66;

  // 4-tier flat-topped stepped sedimentary mesa with angular Spur buttresses & sand talus fans
  const tiers = [
    { y0: 0, y1: 14, rx: 63, rz: 58, body: S.sandGold, rim: S.ironband },
    { y0: 14, y1: 36, rx: 52, rz: 47, body: S.ironband, rim: S.redrockDeep },
    { y0: 36, y1: 58, rx: 42, rz: 37, body: S.purpleShale, rim: S.redrockRust },
    { y0: 58, y1: 80, rx: 32, rz: 28, body: S.redrockVermilion, rim: S.ochreGold },
    { y0: 80, y1: 98, rx: 24, rz: 20, body: S.sandstoneBuff, rim: S.calicheCream },
  ];

  for (const tier of tiers) {
    for (let y = tier.y0; y <= tier.y1; y += 1) {
      const t = (y - tier.y0) / Math.max(1, tier.y1 - tier.y0);
      const batter = 1 - t * 0.08;
      const rx = tier.rx * batter;
      const rz = tier.rz * batter;
      const maxX = Math.ceil(rx + 4);
      const maxZ = Math.ceil(rz + 4);
      const fn = y >= tier.y1 - 2 ? tier.rim : tier.body;

      for (let dz = -maxZ; dz <= maxZ; dz += 1) {
        for (let dx = -maxX; dx <= maxX; dx += 1) {
          const ang = Math.atan2(dz, dx);
          // Blocky canyon mesa spurs & eroded drainage gullies
          const spur = 1 + 0.11 * Math.cos(ang * 4 + 0.4) - 0.07 * Math.sin(ang * 7);
          const norm = Math.max(
            Math.abs(dx) / (rx * spur),
            Math.abs(dz) / (rz * spur),
            Math.hypot(dx / (rx * spur), dz / (rz * spur)) * 0.84
          );
          if (norm <= 1.0) {
            g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
          }
        }
      }
    }
  }

  // Wind-drifted golden sand talus ramps & collapsed caprock boulders on the benches
  sweepOrganicSpan(g, [[cx - 56, 8, cz + 26, 12, 6, 12], [cx - 32, 36, cz + 18, 7, 5, 7]], S.sandGold);
  sweepOrganicSpan(g, [[cx + 54, 8, cz - 24, 11, 6, 11], [cx + 30, 36, cz - 16, 7, 5, 7]], S.sandTan);
  g.ellipsoid(cx + 36, 40, cz + 20, 7, 5, 6, S.ochreGold);
  g.ellipsoid(cx - 26, 61, cz - 16, 6, 4, 5, S.calicheCream);
  g.ellipsoid(cx - 44, 17, cz - 30, 7, 4.5, 6, S.scrubOlive);
  g.ellipsoid(cx + 42, 17, cz + 32, 8, 4.5, 6, S.scrubSage);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 4. `c10_dsv_dry_canyon_gravel_wash` (峡谷干涸砾床 — `0.036m`, Y >= 52!)
// ============================================================================

function buildDryCanyonGravelWashV3(id, ctx) {
  const g = grid(140, 84, 134, 0.036);
  const strata = canyonStrata([0x4a2419, 0x7d2918, 0xa63f24, 0xcc5630, 0xd98a3c, 0xe8b46b], 5);

  // Dry gravel & boulder arroyo wash bed flanked by high stratified redrock canyon escarpments (Y ~ 76 >= 52!)
  for (let z = 6; z <= 127; z += 1) {
    const washCenter = 70 + Math.sin(z * 0.048) * 16;
    for (let x = 6; x <= 133; x += 1) {
      const dist = x - washCenter;
      const absD = Math.abs(dist);
      if (absD <= 26) {
        // Dry cobble & gravel wash channel with subtle flood bars
        const bar = Math.round(Math.cos((dist / 26) * Math.PI) * -2 + Math.sin(x * 0.2 + z * 0.18) * 1.2);
        const h = Math.max(3, 9 + bar);
        const fn = absD < 10 ? S.gravelGrey : absD < 19 ? S.cobbleWarm : S.sandGold;
        g.box(x, 0, z, x, h, z, fn);
      } else {
        // Steep redrock canyon banks rising to y = 76 on NW and y = 64 on SE!
        const bankT = Math.min(1, (absD - 26) / 28);
        const maxCliff = dist < 0
          ? 76 - Math.round(Math.abs(z - 58) * 0.22)
          : 64 - Math.round(Math.abs(z - 74) * 0.2);
        const stepH = Math.round(9 + Math.pow(bankT, 0.58) * (maxCliff - 9) + Math.sin(z * 0.12) * 2);
        // Flash-flood undercut notch along y = 11..16 right at bank toe
        g.box(x, 0, z, x, Math.max(8, stepH), z, stepH >= maxCliff - 3 ? S.calicheCream : strata);
        if (absD < 30 && stepH > 20) {
          g.clearBox(x, 10, z, x, 15, z);
        }
      }
    }
  }

  // Rounded mid-wash flash-flood boulder bar & wedged bleached driftwood trunks!
  g.ellipsoid(66, 13, 62, 10, 6.5, 8, S.gravelGrey);
  g.ellipsoid(75, 12, 56, 7.5, 5.5, 6.5, S.redrockRust);
  g.ellipsoid(58, 11, 86, 8, 5, 7, S.cobbleWarm);

  // Gnarled sun-bleached driftwood trunk & forked roots jammed against the boulder bar
  sweepOrganicSpan(
    g,
    [
      [48, 11, 44, 3.6, 3.2, 3.6],
      [66, 17, 58, 3.0, 2.8, 3.0],
      [88, 21, 73, 2.2, 2.2, 2.2],
    ],
    S.driftwoodBleached
  );
  strand(g, [[84, 20, 70], [95, 27, 68]], S.driftwood, 1.6);
  strand(g, [[49, 11, 45], [41, 16, 39]], S.driftwood, 1.8);
  strand(g, [[49, 11, 45], [43, 13, 52]], S.driftwoodBleached, 1.6);

  // Hardy desert scrub perched on canyon ledges
  g.ellipsoid(24, 52, 96, 8, 5, 7, S.scrubOlive);
  g.ellipsoid(116, 48, 42, 7, 5, 7, S.scrubSage);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 5. `c10_dsv_cliff_draped_bramble_bush` (赤壁悬垂荆丛 — `0.028m`)
// ============================================================================

function buildCliffDrapedBrambleBushV3(id, ctx) {
  const g = grid(122, 108, 112, 0.028);
  const strata = canyonStrata([0x4a2419, 0x7d2918, 0xa63f24, 0xcc5630, 0xd98a3c, 0xf2d9a6], 6);

  // Steep fissured redrock cliff escarpment (z = 10..62, y = 0..102) + rocky talus toe apron (z = 56..102)
  for (let z = 10; z <= 100; z += 1) {
    for (let x = 10; x <= 111; x += 1) {
      const nx = (x - 60.5) / 51;
      if (Math.abs(nx) > 1.0) continue;
      if (z <= 60) {
        const cliffTop = Math.round(101 - nx * nx * 24 - Math.max(0, z - 38) * 0.45 + Math.sin(x * 0.14) * 2.5);
        g.box(x, 0, z, x, Math.max(12, cliffTop), z, cliffTop > 92 ? S.calicheCream : strata);
      } else {
        const apronT = (z - 60) / 40;
        if (apronT + nx * nx * 0.55 <= 1.05) {
          const h = Math.max(3, Math.round((1 - apronT) * 20 + Math.sin(x * 0.19 + z * 0.17) * 1.6));
          g.box(x, 0, z, x, h, z, apronT > 0.45 ? S.sandGold : strata);
        }
      }
    }
  }
  // Vertical rock crevice cleft down the front cliff face where roots anchor
  g.clearBox(55, 42, 54, 66, 94, 62);

  // Gnarled woody crown rootstock wedged into the upper cliff cleft (y = 84..98)
  g.ellipsoid(60, 90, 56, 12, 6, 8, S.scrubOlive);
  sweepOrganicSpan(g, [[50, 92, 52, 3.2, 3.0, 3.2], [60, 88, 59, 4.0, 3.5, 4.0], [72, 93, 53, 3.0, 2.8, 3.0]], S.brambleBark);

  // 7 Cascading thorny bramble vine curtains draping down the sheer redrock wall (y = 90 -> 20)
  const vines = [
    [34, 84, 24],
    [44, 88, 19],
    [54, 89, 16],
    [61, 88, 15],
    [69, 89, 18],
    [79, 87, 22],
    [89, 83, 28],
  ];
  for (let v = 0; v < vines.length; v += 1) {
    const [vx, yTop, yBot] = vines[v];
    const pts = [[60 + (vx - 60) * 0.45, yTop + 3, 57]];
    for (let s = 1; s <= 6; s += 1) {
      const t = s / 6;
      const sway = Math.sin(t * Math.PI * 2 + v * 1.1) * 4;
      const py = Math.round(yTop - t * (yTop - yBot));
      const pz = 60 + Math.round(Math.sin(t * Math.PI) * 5) + (t > 0.8 ? 3 : 0);
      pts.push([vx + sway, py, pz]);
    }
    strand(g, pts, S.brambleBark, 1.8);

    // Foliage pads, ivory thorns & drought wildflowers along each hanging vine!
    for (let s = 1; s <= 5; s += 1) {
      const [px, py, pz] = pts[s];
      g.ellipsoid(px, py, pz + 1, 5.8, 4.2, 4.0, (s + v) % 2 === 0 ? S.scrubOlive : S.scrubSage);
      strand(g, [[px, py, pz + 3], [px + (s % 2 === 0 ? 3 : -3), py - 2, pz + 6]], S.thornIvory, 0.9);
      if ((s + v) % 2 === 0) {
        g.ellipsoid(px + 2, py + 1, pz + 4, 2.2, 2.0, 2.2, (s + v) % 4 === 0 ? S.bloomGold : S.bloomRose);
      }
    }
  }

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 6. `c10_dsv_weathered_sandstone_butte` (砂岩风化孤柱 — `0.038m`)
// ============================================================================

function buildWeatheredSandstoneButteV3(id, ctx) {
  const g = grid(128, 126, 122, 0.038);
  const strata = canyonStrata([0x4a2419, 0x63434d, 0x7d2918, 0xa63f24, 0xcc5630, 0xd98a3c, 0xf2d9a6], 5);

  // Rippled desert gravel & red-talus pediment base (y = 0..16)
  for (let z = 6; z <= 115; z += 1) {
    for (let x = 6; x <= 121; x += 1) {
      const nx = (x - 64) / 57;
      const nz = (z - 61) / 54;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 14));
      g.box(x, 0, z, x, h, z, d < 0.7 ? strata : S.sandGold);
    }
  }

  // Soaring isolated sandstone tower butte (cx = 52, cz = 60, y = 12..120) with natural wind-window!
  for (let y = 12; y <= 120; y += 1) {
    const t = (y - 12) / 108;
    const stepLedge = (Math.floor(y / 13) % 2) * 2.2;
    const rx = Math.max(10, 31 * (1 - t * 0.56) + stepLedge);
    const rz = Math.max(9, 27 * (1 - t * 0.54) + stepLedge);
    const fn = y >= 113 ? S.calicheCream : strata;
    const maxX = Math.ceil(rx + 2);
    const maxZ = Math.ceil(rz + 2);

    for (let dz = -maxZ; dz <= maxZ; dz += 1) {
      for (let dx = -maxX; dx <= maxX; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const flute = 1 + 0.1 * Math.cos(ang * 6);
        if (Math.hypot(dx / (rx * flute), dz / (rz * flute)) <= 1.0) {
          g.set(52 + dx, y, 60 + dz, fn(52 + dx, y, 60 + dz));
        }
      }
    }
  }
  // Natural wind-eroded sky-window aperture pierced cleanly through upper-middle spire (y = 64..82)
  for (let y = 64; y <= 82; y += 1) {
    const wy = (y - 73) / 9;
    const halfW = Math.round(Math.sqrt(Math.max(0, 1 - wy * wy)) * 6.5);
    if (halfW >= 1) {
      g.clearBox(52 - halfW, y, 36, 52 + halfW, y, 84);
    }
  }

  // Serrated saddle ridge & companion stone fang pinnacle on East flank (cx = 92, cz = 64, y = 12..76)
  sweepOrganicSpan(g, [[66, 28, 61, 12, 12, 12], [90, 24, 63, 13, 11, 13]], strata);
  for (let y = 12; y <= 76; y += 1) {
    const t = (y - 12) / 64;
    const r = Math.max(4.5, 17 * (1 - t * 0.68));
    g.ellipsoid(92, y, 64, r * 1.1, 1.0, r * 0.95, y > 70 ? S.sandstoneBuff : strata);
  }

  g.ellipsoid(28, 14, 88, 7, 4.5, 6, S.scrubOlive);
  g.ellipsoid(102, 13, 38, 7, 4.5, 6, S.scrubSage);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 7. `c10_dsv_rust_banded_strata_wall` (铁锈层理岩墙 — `0.038m`)
// ============================================================================

function buildRustBandedStrataWallV3(id, ctx) {
  const g = grid(146, 102, 110, 0.038);
  const bandShaders = [
    S.ironband,
    S.redrockRust,
    S.purpleShale,
    S.redrockVermilion,
    S.ochreGold,
    S.calicheCream,
  ];

  // Tilted & folded sedimentary fault-scarp cliff with a crisp geological normal-fault offset at x = 76!
  const foldedStrataPaint = (x, y, z) => {
    const faultThrow = x >= 76 ? 11 : 0;
    const dip = (x - 73) * 0.24 + Math.sin(x * 0.055) * 6.5 + Math.cos(z * 0.07) * 2.0;
    const hIdx = Math.abs(Math.floor((y + dip + faultThrow) / 8)) % bandShaders.length;
    return bandShaders[hIdx](x, y, z);
  };

  // Talus gravel & golden sand apron along front & rear of fault wall (y = 0..15)
  for (let z = 8; z <= 101; z += 1) {
    for (let x = 8; x <= 137; x += 1) {
      const nx = (x - 72.5) / 65;
      const nz = (z - 54.5) / 47;
      if (Math.max(Math.abs(nx), Math.abs(nz)) > 1.0) continue;
      const h = Math.max(3, Math.round(12 * (1 - Math.abs(nz) * 0.65)));
      g.box(x, 0, z, x, h, z, z > 72 ? S.sandGold : S.cobbleWarm);
    }
  }

  // Main tilted escarpment wall mass (x = 12..133, z = 22..74, y = 10..96) + 2 projecting rock buttresses
  for (let x = 12; x <= 133; x += 1) {
    const faultStep = x >= 76 ? -7 : 4;
    const crestY = Math.min(97, Math.max(58, Math.round(88 + faultStep + Math.sin(x * 0.06) * 6 - Math.pow((x - 73) / 64, 2) * 18)));
    const buttress =
      Math.exp(-Math.pow((x - 46) / 10, 2)) * 13 +
      Math.exp(-Math.pow((x - 102) / 11, 2)) * 12;

    for (let y = 10; y <= crestY; y += 1) {
      const t = (y - 10) / Math.max(1, crestY - 10);
      const ledge = (Math.floor((y + (x >= 76 ? 5 : 0)) / 11) % 2) * 2;
      const zBack = 22 + Math.round(t * 8);
      const zFront = Math.round(64 - t * 14 + buttress * (1 - t * 0.62) + ledge);
      g.box(x, y, zBack, x, y, zFront, foldedStrataPaint);
    }
  }

  // Fault-line breccia rib & hardy scrub bushes along toe scree
  strand(g, [[75, 12, 68], [76, 52, 60], [77, 84, 49]], S.ironband, 2.2);
  g.ellipsoid(30, 14, 82, 8, 4.5, 6, S.scrubOlive);
  g.ellipsoid(116, 13, 80, 7, 4.5, 6, S.scrubSage);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 8. `c10_dsv_red_earth_white_thorn` (红土白刺矮丛 — `0.028m`, Y >= 52!)
// ============================================================================

function buildRedEarthWhiteThornV3(id, ctx) {
  const g = grid(120, 78, 116, 0.028);
  const strata = canyonStrata([0x4a2419, 0x7d2918, 0xa63f24, 0xd98a3c, 0xf2d9a6], 5);

  // Desiccated polygonal mud-cracked iron-red clay badlands terrace (y = 0..15)
  for (let z = 8; z <= 107; z += 1) {
    for (let x = 8; x <= 111; x += 1) {
      const nx = (x - 60) / 52;
      const nz = (z - 58) / 50;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      // Polygonal mud-crack network
      const crackA = Math.abs(Math.sin(x * 0.14 + Math.cos(z * 0.11) * 1.4));
      const crackB = Math.abs(Math.cos(z * 0.15 - Math.sin(x * 0.1) * 1.3));
      const isCrack = crackA < 0.09 || crackB < 0.09;
      const baseH = Math.max(3, Math.round((1 - d * d) * 13));
      g.box(x, 0, z, x, isCrack ? Math.max(2, baseH - 3) : baseH, z, isCrack ? S.redClayCrack : S.redClay);
    }
  }

  // Banded red-sandstone badlands hoodoo pier & boulder on NW corner anchoring silhouette to Y ~ 68 >= 52!
  for (let y = 10; y <= 68; y += 1) {
    const t = (y - 10) / 58;
    const r = Math.max(6, 20 * (1 - t * 0.55) + Math.sin(y * 0.35) * 1.5);
    g.ellipsoid(34, y, 36, r * 1.15, 1.0, r * 0.95, y > 62 ? S.calicheCream : strata);
  }
  g.ellipsoid(52, 18, 32, 11, 7, 9, S.ochreGold);

  // 3 Dense white-thorn desert cushion shrubs bristling with bone-white long spines & crimson buds!
  const shrubs = [
    { cx: 68, cz: 64, rx: 22, ry: 16, rz: 20, spines: 20 },
    { cx: 38, cz: 76, rx: 15, ry: 12, rz: 14, spines: 12 },
    { cx: 88, cz: 42, rx: 14, ry: 11, rz: 13, spines: 10 },
  ];
  for (const sh of shrubs) {
    g.ellipsoid(sh.cx, 18 + sh.ry * 0.45, sh.cz, sh.rx, sh.ry, sh.rz, S.scrubOlive);
    g.ellipsoid(sh.cx + 2, 20 + sh.ry * 0.55, sh.cz - 1, sh.rx * 0.78, sh.ry * 0.75, sh.rz * 0.78, S.scrubSage);
    for (let i = 0; i < sh.spines; i += 1) {
      const yaw = i * 2.39996;
      const pitch = 0.25 + (i % 4) * 0.24;
      const r0 = sh.rx * 0.55;
      const r1 = sh.rx + 8;
      const x0 = sh.cx + Math.cos(yaw) * Math.cos(pitch) * r0;
      const y0 = 18 + Math.sin(pitch) * sh.ry * 0.7;
      const z0 = sh.cz + Math.sin(yaw) * Math.cos(pitch) * r0;
      const x1 = sh.cx + Math.cos(yaw) * Math.cos(pitch) * r1;
      const y1 = 20 + Math.sin(pitch) * (sh.ry + 9);
      const z1 = sh.cz + Math.sin(yaw) * Math.cos(pitch) * r1;
      strand(g, [[x0, y0, z0], [x1, y1, z1]], S.thornIvory, 1.05);
      if (i % 4 === 0) {
        g.ellipsoid((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 1, (z0 + z1) * 0.5, 2.0, 1.8, 2.0, S.bloomRose);
      }
    }
  }

  // Fleshy blue-green desert succulent rosette mat nestled beside the main shrub
  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    sweepOrganicSpan(
      g,
      [
        [88, 13, 78, 3.2, 2.2, 3.2],
        [88 + Math.cos(a) * 11, 18, 78 + Math.sin(a) * 11, 2.0, 1.6, 2.0],
      ],
      S.succulentTeal
    );
  }

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 9. `c10_dsv_basalt_hex_column_cluster` (玄武六棱柱群 — `0.036m`)
// ============================================================================

function buildBasaltHexColumnClusterV3(id, ctx) {
  const g = grid(130, 118, 130, 0.036);

  // Dark scoria & volcanic ash base shelf (y = 0..10)
  for (let z = 8; z <= 121; z += 1) {
    for (let x = 8; x <= 121; x += 1) {
      const d = Math.hypot((x - 65) / 56, (z - 65) / 56);
      if (d <= 1.0) {
        g.box(x, 0, z, x, Math.max(3, Math.round((1 - d * d) * 10)), z, d > 0.8 ? S.ashDark : S.scoriaBlack);
      }
    }
  }

  // True hexagonal-lattice organ-pipe basalt column cluster (stepped from y = 20 up to y = 112!)
  const spacing = 16.5;
  const rowStepZ = spacing * 0.866;
  for (let row = -3; row <= 3; row += 1) {
    for (let col = -3; col <= 3; col += 1) {
      const cx = 65 + col * spacing + (Math.abs(row) % 2 === 1 ? spacing * 0.5 : 0);
      const cz = 65 + row * rowStepZ;
      const dist = Math.hypot(cx - 65, cz - 65);
      if (dist > 49) continue;

      // Asymmetric organ-pipe spire peak slightly NW of center
      const peakDist = Math.hypot(cx - 57, cz - 58);
      const rawH = Math.round(112 - peakDist * 1.55 + Math.sin(col * 2.3 + row * 1.7) * 8);
      const topY = Math.max(20, Math.min(112, rawH));
      stampHexPrism(g, cx, cz, 4, topY, 9.2, S.basaltDark, S.basaltMid, S.basaltEdge);

      // Thermophilic golden-orange fire-moss cushions in column joint crevices
      if ((row + col) % 3 === 0 && topY < 86) {
        g.ellipsoid(cx + 3, topY + 1, cz - 2, 4.2, 2.0, 4.2, row % 2 === 0 ? S.fireMossOrange : S.fireMossGold);
      }
    }
  }

  // Glowing cooling-fissure seam at toe of lower columns
  strand(g, [[46, 10, 96], [64, 12, 92], [82, 10, 98]], S.lavaOrange, 1.4, EMISSIVE);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 10. `c10_dsv_sulfur_crystal_fumarole` (硫磺黄晶气孔 — `0.035m`)
// ============================================================================

function buildSulfurCrystalFumaroleV3(id, ctx) {
  const g = grid(126, 116, 126, 0.035);
  const cx = 58;
  const cz = 62;

  // Volcanic scoria & ash base mound rising into a steep solfatara fumarole vent (y = 0..58)
  for (let z = 6; z <= 119; z += 1) {
    for (let x = 6; x <= 119; x += 1) {
      const dMain = Math.hypot(x - cx, z - cz);
      const dSide = Math.hypot(x - 92, z - 72);
      if (dMain > 53 && dSide > 26) continue;

      const hMain = dMain <= 53 ? Math.round(Math.pow(1 - dMain / 53, 1.35) * 58 + Math.sin(x * 0.18 + z * 0.15) * 1.8) : 0;
      const hSide = dSide <= 26 ? Math.round(Math.pow(1 - dSide / 26, 1.3) * 34) : 0;
      const h = Math.max(2, hMain, hSide);
      const isSulfurZone = dMain < 24 || dSide < 11;
      const fn = isSulfurZone
        ? (dMain < 15 ? S.sulfurBright : S.sulfurCrust)
        : (h < 10 ? S.ashDark : S.scoriaCharcoal);
      g.box(x, 0, z, x, h, z, fn);
    }
  }

  // Hollowed glowing crimson-orange fumarole vent throat (y = 40..58)
  lathe(g, cx, cz, [[40, 6], [52, 9], [59, 12]], 0);
  lathe(g, cx, cz, [[38, 7], [46, 8]], S.lavaOrange, EMISSIVE);

  // Radial bright lemon-yellow & canary native sulfur crystal spires encrusting the vent rim!
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    const bx = cx + Math.cos(a) * 13;
    const bz = cz + Math.sin(a) * 13;
    const tx = cx + Math.cos(a) * 19;
    const tz = cz + Math.sin(a) * 19;
    const ty = 62 + (k % 3) * 5;
    sweepOrganicSpan(
      g,
      [
        [bx, 48, bz, 3.4, 2.5, 3.4],
        [tx, ty, tz, 1.2, 2.0, 1.2],
      ],
      k % 2 === 0 ? S.sulfurLemon : S.sulfurBright
    );
  }

  // Continuous billowy geothermal steam plume rising solidly from inside the vent throat (y = 46..110, 0 floating!)
  const steamBillows = [
    [cx, 48, cz, 6.5, 6.0],
    [cx + 2, 57, cz - 1, 7.5, 6.5],
    [cx + 5, 67, cz - 3, 9.0, 7.0],
    [cx + 9, 78, cz - 5, 11.0, 7.5],
    [cx + 14, 90, cz - 7, 13.0, 8.0],
    [cx + 19, 101, cz - 9, 10.5, 7.5],
  ];
  for (let i = 0; i < steamBillows.length; i += 1) {
    const [sx, sy, sz, rx, ry] = steamBillows[i];
    g.ellipsoid(sx, sy, sz, rx, ry, rx * 0.92, i % 2 === 0 ? S.steamWhite : S.steamWarm);
  }

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 11. `c10_dsv_ember_fissure_scoria_rock` (余烬暗红裂岩 — `0.035m`)
// ============================================================================

function buildEmberFissureScoriaRockV3(id, ctx) {
  const g = grid(136, 92, 128, 0.035);
  const cx = 68;
  const cz = 64;

  // Continuous magma-heated basal volcanic bedrock & incandescent magma core bed (y = 0..16)
  for (let z = 6; z <= 121; z += 1) {
    for (let x = 6; x <= 129; x += 1) {
      const d = Math.hypot((x - cx) / 60, (z - cz) / 56);
      if (d > 1.0) continue;
      g.box(x, 0, z, x, 9, z, S.scoriaBlack);
    }
  }

  // Four massive heaved vesicular scoria crag quadrants split by a cross-shaped glowing magma canyon!
  const crags = [
    { qx: cx - 23, qz: cz - 21, h: 82, rx: 28, rz: 26 },
    { qx: cx + 24, qz: cz - 20, h: 74, rx: 27, rz: 25 },
    { qx: cx - 22, qz: cz + 22, h: 68, rx: 27, rz: 25 },
    { qx: cx + 23, qz: cz + 21, h: 78, rx: 28, rz: 26 },
  ];
  for (const cr of crags) {
    for (let y = 9; y <= cr.h; y += 1) {
      const t = (y - 9) / (cr.h - 9);
      const rx = cr.rx * (1 - t * 0.58) + Math.sin(y * 0.33) * 1.6;
      const rz = cr.rz * (1 - t * 0.58) + Math.cos(y * 0.31) * 1.6;
      const shiftX = cr.qx + Math.sign(cr.qx - cx) * t * 5;
      const shiftZ = cr.qz + Math.sign(cr.qz - cz) * t * 5;
      g.ellipsoid(
        shiftX,
        y,
        shiftZ,
        Math.max(4, rx),
        1.2,
        Math.max(4, rz),
        y % 7 === 0 ? S.ashDark : y > cr.h - 10 ? S.scoriaBlack : S.scoriaCharcoal
      );
    }
  }

  // Carve & paint the cross-shaped incandescent magma fissure seams deep between the 4 crags!
  for (let z = 14; z <= 114; z += 1) {
    const wiggleX = cx + Math.round(Math.sin(z * 0.09) * 4);
    g.clearBox(wiggleX - 5, 14, z, wiggleX + 5, 86, z);
    g.box(wiggleX - 5, 9, z, wiggleX + 5, 12, z, S.emberRed, EMISSIVE);
    g.box(wiggleX - 3, 12, z, wiggleX + 3, 14, z, S.lavaOrange, EMISSIVE);
    g.box(wiggleX - 1, 14, z, wiggleX + 1, 15, z, S.lavaCore, EMISSIVE);
  }
  for (let x = 14; x <= 122; x += 1) {
    const wiggleZ = cz + Math.round(Math.cos(x * 0.085) * 4);
    g.clearBox(x, 14, wiggleZ - 5, x, 86, wiggleZ + 5);
    g.box(x, 9, wiggleZ - 5, x, 12, wiggleZ + 5, S.emberRed, EMISSIVE);
    g.box(x, 12, wiggleZ - 3, x, 14, wiggleZ + 3, S.lavaOrange, EMISSIVE);
    g.box(x, 14, wiggleZ - 1, x, 15, wiggleZ + 1, S.lavaCore, EMISSIVE);
  }

  // Secondary glowing ember veins climbing up the fractured scoria crag walls
  strand(g, [[cx - 6, 15, cz - 14], [cx - 18, 34, cz - 18], [cx - 25, 52, cz - 22]], S.lavaOrange, 1.5, EMISSIVE);
  strand(g, [[cx + 6, 15, cz + 14], [cx + 19, 36, cz + 19], [cx + 26, 54, cz + 23]], S.emberRed, 1.5, EMISSIVE);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 12. `c10_dsv_cooled_ropy_pahoehoe_crust` (冷却绳纹熔壳 — `0.035m`, Y >= 52!)
// ============================================================================

function buildCooledRopyPahoehoeCrustV3(id, ctx) {
  const g = grid(138, 78, 130, 0.035);

  // High basalt fault-ledge cascade on North-West headwall (y = 0..70, Y >= 70 >= 52!)
  // spilling into a braided parabolic ropy pahoehoe lava lobe fan across the SE floor!
  for (let z = 6; z <= 123; z += 1) {
    for (let x = 6; x <= 131; x += 1) {
      const nx = (x - 69) / 62;
      const nz = (z - 65) / 58;
      if (Math.hypot(nx, nz) > 1.04) continue;

      // Diagonal fault-step coordinate u running from NW (-1) to SE (+1)
      const u = (x - 69 + (z - 65)) / 118;
      const v = (x - 69 - (z - 65)) / 118;

      let baseH;
      if (u < -0.28) {
        // High volcanic basalt bench & fractured scoria cliff wall (y = 42..70)
        const cliffT = Math.min(1, (-0.28 - u) / 0.55);
        baseH = Math.round(38 + cliffT * 30 + Math.sin(v * 11) * 3);
      } else if (u < 0.05) {
        // Steep frozen pahoehoe lava cascade draped down the fault scarp (y = 16..40)
        const cascadeT = (u + 0.28) / 0.33;
        baseH = Math.round(38 - cascadeT * 23);
      } else {
        // Braided lower pahoehoe flow lobe fan (y = 6..16)
        baseH = Math.max(4, Math.round(15 - u * 9));
      }

      // Parabolic braided rope ridges characteristic of advancing pahoehoe lava lobes!
      const arcCoord = u * 26 - v * v * 14;
      const ropeWave = Math.sin(arcCoord * 1.45);
      const ropeH = Math.abs(v) < 0.62 ? Math.round((ropeWave + 1) * 1.9) : 0;
      const totalH = Math.max(3, baseH + ropeH);

      const isHeadwallCliff = u < -0.35 && Math.abs(v) > 0.36;
      const fn = isHeadwallCliff
        ? S.basaltMid
        : ropeWave > 0.35
          ? S.obsidianSatin
          : ropeWave < -0.35
            ? S.obsidianBronze
            : S.basaltDark;
      g.box(x, 0, z, x, totalH, z, fn);
    }
  }

  // Domed lava-tumulus pressure blister on lower lobe (cx = 84, cz = 78, y = 14..38) cracked with glowing magma!
  g.ellipsoid(84, 22, 78, 20, 14, 18, S.obsidianSatin);
  g.clearBox(79, 26, 70, 89, 38, 86);
  g.box(80, 22, 72, 88, 26, 84, S.emberRed, EMISSIVE);
  g.box(82, 26, 74, 86, 28, 82, S.lavaOrange, EMISSIVE);
  strand(g, [[34, 62, 34], [48, 42, 48], [62, 22, 60]], S.emberRed, 1.5, EMISSIVE);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 13. `c10_dsv_ash_charred_snag_trunk` (火山灰焦枯木 — `0.028m`)
// ============================================================================

function buildAshCharredSnagTrunkV3(id, ctx) {
  const g = grid(122, 116, 118, 0.028);
  const cx = 60;
  const cz = 59;

  // Drifted silver-grey volcanic ash ridge & jagged obsidian boulders (y = 0..16)
  for (let z = 8; z <= 109; z += 1) {
    for (let x = 8; x <= 113; x += 1) {
      const d = Math.hypot((x - cx) / 52, (z - cz) / 50);
      if (d > 1.0) continue;
      const drift = Math.round((1 - d * d) * 14 + Math.sin(x * 0.12 + z * 0.09) * 2);
      g.box(x, 0, z, x, Math.max(3, drift), z, x < cx - 6 ? S.ashSilver : S.ashDark);
    }
  }
  g.ellipsoid(32, 15, 76, 10, 7, 8, S.obsidianSatin);
  g.ellipsoid(88, 14, 40, 9, 6, 8, S.scoriaBlack);

  // 6 Spreading charred buttress roots + pioneer thermophilic fire-moss cushions
  for (let r = 0; r < 6; r += 1) {
    const a = (r / 6) * Math.PI * 2 + 0.25;
    sweepOrganicSpan(
      g,
      [
        [cx + Math.cos(a) * 6, 20, cz + Math.sin(a) * 6, 5.2, 4.5, 5.2],
        [cx + Math.cos(a) * 20, 14, cz + Math.sin(a) * 20, 3.6, 3.2, 3.6],
        [cx + Math.cos(a) * 34, 9, cz + Math.sin(a) * 34, 2.0, 2.0, 2.0],
      ],
      r % 2 === 0 ? S.charcoalBark : S.ashCrustedBark
    );
    if (r % 2 === 0) {
      g.ellipsoid(cx + Math.cos(a + 0.35) * 16, 15, cz + Math.sin(a + 0.35) * 16, 5.5, 3.0, 5.5, S.fireMossOrange);
    }
  }

  // Crooked charred ancient trunk bole with windward (-X) pale volcanic ash coat (y = 14..88)
  const barkPaint = (x, y, z) => (x < cx - 3 ? S.ashCrustedBark(x, y, z) : S.charcoalBark(x, y, z));
  sweepOrganicSpan(
    g,
    [
      [cx, 14, cz, 12.5, 6.0, 12.0],
      [cx - 4, 38, cz + 3, 10.0, 6.0, 9.5],
      [cx + 3, 64, cz - 2, 8.0, 5.5, 7.8],
      [cx + 6, 88, cz - 4, 5.2, 4.5, 5.2],
    ],
    barkPaint
  );

  // Hollowed smoldering heartwood cavity on +Z face glowing internally with red-orange embers!
  g.clearBox(cx - 5, 26, cz + 2, cx + 4, 52, cz + 14);
  g.box(cx - 4, 26, cz + 1, cx + 3, 50, cz + 3, S.emberRed, EMISSIVE);
  g.box(cx - 2, 32, cz + 2, cx + 1, 44, cz + 4, S.lavaOrange, EMISSIVE);

  // Three jagged lightning-splintered dead boughs reaching widely across X & Z (y up to 112)
  sweepOrganicSpan(
    g,
    [
      [cx + 4, 78, cz - 3, 4.8, 4.5, 4.8],
      [cx + 22, 96, cz - 14, 3.2, 3.2, 3.2],
      [cx + 36, 110, cz - 22, 1.5, 1.8, 1.5],
    ],
    barkPaint
  );
  sweepOrganicSpan(
    g,
    [
      [cx - 2, 62, cz + 2, 4.6, 4.2, 4.6],
      [cx - 24, 78, cz + 18, 3.0, 3.0, 3.0],
      [cx - 38, 92, cz + 28, 1.5, 1.8, 1.5],
    ],
    barkPaint
  );
  sweepOrganicSpan(
    g,
    [
      [cx + 5, 84, cz - 3, 4.0, 4.0, 4.0],
      [cx - 8, 102, cz - 20, 2.4, 2.4, 2.4],
      [cx - 14, 112, cz - 30, 1.3, 1.5, 1.3],
    ],
    S.charcoalBark
  );

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 14. `c10_dsv_bubbling_ash_mud_pot` (沸腾灰泥泡池 — `0.034m`, Y >= 52!)
// ============================================================================

function buildBubblingAshMudPotV3(id, ctx) {
  const g = grid(134, 82, 132, 0.034);
  const cx = 67;
  const cz = 68;

  // Hydrothermal sinter cauldron rimmed on the North-East shoulder by a tall sulfur-stained volcanic scoria crag (Y ~ 74 >= 52!)
  for (let z = 6; z <= 125; z += 1) {
    for (let x = 6; x <= 127; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const dCrag = Math.hypot(x - 94, z - 32);
      if (r > 56 && dCrag > 32) continue;

      let h;
      let fn;
      if (r < 34) {
        // Sunken viscous boiling lead-grey mud cauldron floor (y = 14)
        h = 14;
        const ripple = Math.sin(r * 0.55);
        fn = ripple > 0.35 ? S.mudBlister : S.mudLead;
      } else {
        // Raised sinter & sulfur-crusted mud embankment wall (y = 16..30)
        const rimPeak = Math.exp(-Math.pow((r - 39) / 8, 2)) * 16;
        h = Math.max(4, Math.round(12 * (1 - Math.min(1, (r - 34) / 24)) + rimPeak));
        fn = r < 43 ? S.sinterPale : (x + z) % 11 === 0 ? S.sulfurCrust : S.ashDark;
      }

      if (dCrag <= 32) {
        const cragH = Math.round(Math.pow(1 - dCrag / 32, 1.15) * 74 + Math.sin(x * 0.2 + z * 0.18) * 2.2);
        if (cragH > h) {
          h = cragH;
          fn = cragH > 58 ? S.scoriaBlack : dCrag < 18 ? S.sulfurCrust : S.scoriaCharcoal;
        }
      }
      g.box(x, 0, z, x, Math.max(3, h), z, fn);
    }
  }

  // 5 Viscous boiling mud-blister domes & concentric mud-splash collars across the cauldron!
  const blisters = [
    [cx - 8, cz + 4, 11, 9],
    [cx + 12, cz - 6, 9, 7.5],
    [cx - 14, cz - 14, 7.5, 6],
    [cx + 8, cz + 16, 8, 6.5],
    [cx - 2, cz - 18, 6.5, 5],
  ];
  for (let i = 0; i < blisters.length; i += 1) {
    const [bx, bz, br, bh] = blisters[i];
    g.ellipsoid(bx, 15, bz, br + 3, 2.5, br + 3, S.sinterPale);
    g.ellipsoid(bx, 15 + bh * 0.45, bz, br, bh, br, S.mudBlister);
    if (i === 0) {
      // Bursting main mud dome revealing glowing hydrothermal throat & grounded rising steam wisp!
      g.clearBox(bx - 3, 19, bz - 3, bx + 3, 28, bz + 3);
      g.ellipsoid(bx, 18, bz, 3.2, 2.2, 3.2, S.lavaOrange, EMISSIVE);
      sweepOrganicSpan(
        g,
        [
          [bx, 19, bz, 4.2, 3.5, 4.2],
          [bx - 4, 34, bz + 2, 5.5, 4.5, 5.5],
          [bx - 8, 52, bz + 5, 6.5, 5.0, 6.5],
        ],
        S.steamWhite
      );
    }
  }

  // Secondary fumarole sulfur crystals & steam wisp on the NE hydrothermal crag
  g.ellipsoid(86, 44, 40, 5, 3, 5, S.sulfurBright);
  sweepOrganicSpan(g, [[86, 45, 40, 3.8, 3.5, 3.8], [83, 60, 43, 5.0, 4.5, 5.0]], S.steamWarm);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 15. `c10_dsv_lava_cavern_collapsed_skylight` (熔岩坍塌天窗 — `0.036m`)
// ============================================================================

function buildLavaCavernCollapsedSkylightV3(id, ctx) {
  const g = grid(138, 88, 134, 0.036);
  const cx = 69;
  const cz = 67;

  // Arched basaltic volcanic roof dome (y = 0..80) over a hollowed subterranean lava river chamber!
  for (let z = 6; z <= 127; z += 1) {
    for (let x = 6; x <= 131; x += 1) {
      const nx = (x - cx) / 62;
      const nz = (z - cz) / 60;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;

      const outerTop = Math.max(8, Math.round((1 - Math.pow(d, 1.65)) * 79 + Math.sin(x * 0.13 + z * 0.11) * 2.4));
      const fn = outerTop > 62 ? S.basaltMid : d > 0.78 ? S.scoriaBlack : S.basaltDark;
      g.box(x, 0, z, x, outerTop, z, fn);
    }
  }

  // Carve the subterranean lava-river cavern tunnel (running N-S along X ~ cx) + collapsed central skylight!
  for (let z = 14; z <= 120; z += 1) {
    const riverX = cx + Math.round(Math.sin(z * 0.055) * 9);
    for (let y = 11; y <= 54; y += 1) {
      const archT = (y - 11) / 43;
      const halfW = Math.round(Math.sqrt(Math.max(0, 1 - archT * archT)) * 28);
      if (halfW >= 2) {
        g.clearBox(riverX - halfW, y, z, riverX + halfW, y, z);
      }
    }
  }

  // Collapsed irregular skylight opening punched down through the upper basalt roof crown (y = 44..84)
  for (let y = 44; y <= 84; y += 1) {
    const flare = 1 + ((y - 44) / 40) * 0.25;
    const rx = 25 * flare;
    const rz = 22 * flare;
    for (let dz = -34; dz <= 34; dz += 1) {
      for (let dx = -36; dx <= 36; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const jag = 1 + 0.12 * Math.sin(ang * 5) + 0.08 * Math.cos(ang * 3);
        if (Math.hypot(dx / (rx * jag), dz / (rz * jag)) <= 1.0) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Paint the blazing subterranean lava river across the cavern floor visible through the skylight & portal!
  for (let z = 16; z <= 118; z += 1) {
    const riverX = cx + Math.round(Math.sin(z * 0.055) * 9);
    g.box(riverX - 22, 8, z, riverX + 22, 11, z, S.emberRed, EMISSIVE);
    g.box(riverX - 14, 11, z, riverX + 14, 13, z, S.lavaOrange, EMISSIVE);
    g.box(riverX - 5, 13, z, riverX + 5, 14, z, S.lavaCore, EMISSIVE);
  }

  // Cooled basaltic drip-teeth around the overhanging skylight rim & pioneer fire-moss on outer rim
  for (let k = 0; k < 10; k += 1) {
    const a = (k / 10) * Math.PI * 2;
    const tx = Math.round(cx + Math.cos(a) * 26);
    const tz = Math.round(cz + Math.sin(a) * 23);
    strand(g, [[tx, 62, tz], [tx, 51 - (k % 3) * 3, tz]], S.basaltEdge, 1.8);
  }
  g.ellipsoid(cx - 36, 62, cz + 12, 8, 3, 7, S.fireMossOrange);
  g.ellipsoid(cx + 34, 60, cz - 16, 7, 3, 6, S.fireMossGold);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 16. `c10_dsv_fire_moss_basalt_boulder` (火苔玄武岩块 — `0.028m`, Y >= 52!)
// ============================================================================

function buildFireMossBasaltBoulderV3(id, ctx) {
  const g = grid(124, 82, 120, 0.028);
  const cx = 62;
  const cz = 60;

  // Geothermally warmed scoria & volcanic ash floor bed (y = 0..13)
  for (let z = 8; z <= 111; z += 1) {
    for (let x = 8; x <= 115; x += 1) {
      const d = Math.hypot((x - cx) / 53, (z - cz) / 51);
      if (d <= 1.0) {
        g.box(x, 0, z, x, Math.max(3, Math.round((1 - d * d) * 12)), z, d > 0.75 ? S.ashDark : S.scoriaBlack);
      }
    }
  }

  // Angular faceted volcanic basalt erratic crag (peaking at y = 74, Y >= 74 >= 52!) + split companion boulder
  for (let y = 10; y <= 74; y += 1) {
    const t = (y - 10) / 64;
    const rx = Math.max(8, 34 * (1 - t * 0.62));
    const rz = Math.max(7, 30 * (1 - t * 0.6));
    const bx = 54 - Math.round(t * 7);
    const bz = 56 - Math.round(t * 4);
    for (let dz = -34; dz <= 34; dz += 1) {
      for (let dx = -36; dx <= 36; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const facet = 1 + 0.13 * Math.cos(ang * 5 + 0.5) - 0.08 * Math.sin(ang * 3);
        if (Math.hypot(dx / (rx * facet), dz / (rz * facet)) <= 1.0) {
          const fn = (dx + dz) > rx * 0.45 ? S.basaltEdge : S.basaltDark;
          g.set(bx + dx, y, bz + dz, fn(bx + dx, y, bz + dz));
        }
      }
    }
  }
  // Companion split basalt slab on SE side (y = 10..44) leaving a warm geothermal cleft between them
  g.ellipsoid(86, 24, 72, 20, 18, 17, S.basaltMid);
  strand(g, [[66, 12, 76], [72, 16, 64], [78, 13, 50]], S.lavaOrange, 1.5, EMISSIVE);

  // Lush velvety thermophilic fire-moss cushions (crimson, fiery orange, solar gold & olive) blanketing ledges!
  const mossPads = [
    [48, 73, 52, 11, 4.0, 10, S.fireMossGold],
    [54, 58, 66, 13, 4.5, 9, S.fireMossOrange],
    [38, 46, 62, 12, 4.5, 10, S.fireMossCrimson],
    [62, 36, 72, 11, 4.0, 9, S.fireMossOlive],
    [86, 41, 71, 13, 4.0, 11, S.fireMossOrange],
    [82, 34, 82, 10, 3.8, 8, S.fireMossGold],
    [44, 24, 78, 11, 3.5, 9, S.fireMossOlive],
    [70, 20, 40, 10, 3.5, 8, S.fireMossCrimson],
  ];
  for (const [mx, my, mz, rx, ry, rz, fn] of mossPads) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, fn);
  }
  // Glowing fiery spore-tips along the warmest crest moss cushions
  for (const [gx, gy, gz] of [[48, 77, 52], [55, 62, 67], [86, 45, 71]]) {
    g.ellipsoid(gx, gy, gz, 3.0, 1.8, 3.0, S.lavaCore, EMISSIVE);
  }

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// Part 2 Descriptor Upgrade Registry (16 entries; Part 1 untouched!)
// ============================================================================

export const V3_PART2_SPECS = Object.freeze({
  c10_dsv_layered_sandstone_hoodoo: Object.freeze({
    vs: 0.036,
    build: buildLayeredSandstoneHoodooV3,
    span: Object.freeze([113, 119, 109]),
  }),
  c10_dsv_redrock_slot_skyline: Object.freeze({
    vs: 0.038,
    build: buildRedrockSlotSkylineV3,
    span: Object.freeze([122, 118, 118]),
  }),
  c10_dsv_ochre_stepped_mesa_rock: Object.freeze({
    vs: 0.038,
    build: buildOchreSteppedMesaRockV3,
    span: Object.freeze([136, 99, 125]),
  }),
  c10_dsv_dry_canyon_gravel_wash: Object.freeze({
    vs: 0.036,
    build: buildDryCanyonGravelWashV3,
    span: Object.freeze([128, 79, 122]),
  }),
  c10_dsv_cliff_draped_bramble_bush: Object.freeze({
    vs: 0.028,
    build: buildCliffDrapedBrambleBushV3,
    span: Object.freeze([102, 104, 91]),
  }),
  c10_dsv_weathered_sandstone_butte: Object.freeze({
    vs: 0.038,
    build: buildWeatheredSandstoneButteV3,
    span: Object.freeze([115, 121, 109]),
  }),
  c10_dsv_rust_banded_strata_wall: Object.freeze({
    vs: 0.038,
    build: buildRustBandedStrataWallV3,
    span: Object.freeze([130, 92, 94]),
  }),
  c10_dsv_red_earth_white_thorn: Object.freeze({
    vs: 0.028,
    build: buildRedEarthWhiteThornV3,
    span: Object.freeze([104, 70, 100]),
  }),
  c10_dsv_basalt_hex_column_cluster: Object.freeze({
    vs: 0.036,
    build: buildBasaltHexColumnClusterV3,
    span: Object.freeze([113, 108, 113]),
  }),
  c10_dsv_sulfur_crystal_fumarole: Object.freeze({
    vs: 0.035,
    build: buildSulfurCrystalFumaroleV3,
    span: Object.freeze([113, 109, 107]),
  }),
  c10_dsv_ember_fissure_scoria_rock: Object.freeze({
    vs: 0.035,
    build: buildEmberFissureScoriaRockV3,
    span: Object.freeze([121, 84, 113]),
  }),
  c10_dsv_cooled_ropy_pahoehoe_crust: Object.freeze({
    vs: 0.035,
    build: buildCooledRopyPahoehoeCrustV3,
    span: Object.freeze([126, 67, 118]),
  }),
  c10_dsv_ash_charred_snag_trunk: Object.freeze({
    vs: 0.028,
    build: buildAshCharredSnagTrunkV3,
    span: Object.freeze([105, 114, 101]),
  }),
  c10_dsv_bubbling_ash_mud_pot: Object.freeze({
    vs: 0.034,
    build: buildBubblingAshMudPotV3,
    span: Object.freeze([116, 74, 119]),
  }),
  c10_dsv_lava_cavern_collapsed_skylight: Object.freeze({
    vs: 0.036,
    build: buildLavaCavernCollapsedSkylightV3,
    span: Object.freeze([125, 68, 121]),
  }),
  c10_dsv_fire_moss_basalt_boulder: Object.freeze({
    vs: 0.028,
    build: buildFireMossBasaltBoulderV3,
    span: Object.freeze([107, 79, 103]),
  }),
});

export const PART2_DESERT_VOLCANIC_IDS = Object.freeze(Object.keys(V3_PART2_SPECS));

export function upgradePart2DesertVolcanicEntry(entry) {
  if (!entry) return entry;
  const spec = V3_PART2_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
