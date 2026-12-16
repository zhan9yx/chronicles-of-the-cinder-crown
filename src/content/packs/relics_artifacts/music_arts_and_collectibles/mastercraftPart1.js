import {
  MASTER,
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

function coarsePaint(kind, hex, step = 2) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(
      Math.floor(x / step) * step,
      Math.floor(y / step) * step,
      Math.floor(z / step) * step
    );
}

function turnBody(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      if (r >= 0.5) {
        g.ellipsoid(cx, y, cz, r, 0.55, r, color, mat);
      }
    }
  }
}

function buildOctPlinth(g, cx, cz, y0, y1, rad, fn, mat = 1) {
  const cut = Math.round(rad * 1.42);
  for (let dz = -rad; dz <= rad; dz += 1) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, fn, mat);
      }
    }
  }
}

function buildRectPlinth(g, x0, x1, z0, z1, woodDark, woodMid, brass, velvet) {
  // Corner bracket feet at y=0..2 + recessed shadow apron
  g.box(x0 + 2, 0, z0 + 2, x1 - 2, 2, z1 - 2, woodDark);
  for (const fx of [x0, x1 - 5]) {
    for (const fz of [z0, z1 - 5]) {
      g.box(fx, 0, fz, fx + 5, 3, fz + 5, woodDark);
      g.box(fx, 1, fz, fx + 5, 2, fz + 5, brass);
    }
  }
  g.box(x0 + 1, 3, z0 + 1, x1 - 1, 5, z1 - 1, woodMid);
  if (velvet) {
    g.box(x0 + 4, 5, z0 + 4, x1 - 4, 6, z1 - 4, velvet);
  }
  const midX = Math.round((x0 + x1) * 0.5);
  g.box(midX - 7, 2, z1 - 1, midX + 7, 4, z1, brass);
}

// ============================================================================
// Group A: 12 Study Curios, Fine Art & Naturalist Collectibles
// ============================================================================

// 1. c11_col_brass_celestial_armillary — 黄铜浑天星轨仪
function buildBrassCelestialArmillary(id, ctx) {
  const vs = 0.0078;
  const g = grid(66, 88, 66, vs);
  const xC0 = 32;
  const xC1 = 33;
  const zC0 = 32;
  const zC1 = 33;
  const yC0 = 48;
  const yC1 = 49;

  const rosewood = coarsePaint('timber', 0x4d221c, 12);
  const darkEbony = coarsePaint('timber', 0x22181a, 12);
  const velvet = coarsePaint('silk', 0x1e3a78, 10);
  const brass = coarsePaint('metal', 0xd6a138, 12);
  const brightGold = coarsePaint('metal', 0xf5cc5c, 12);
  const copper = coarsePaint('metal', 0xb86234, 10);
  const veinsilver = coarsePaint('metal', 0xdbe4ee, 10);
  const lapis = coarsePaint('glaze', 0x2255cc, 6);
  const sunCore = coarsePaint('glaze', 0xffd24d, 6);

  function octPlinthTier(y0, y1, radPairs, cutPairs, fn) {
    for (let bz = -radPairs; bz <= radPairs; bz += 1) {
      const maxBx = Math.min(radPairs, cutPairs - Math.abs(bz));
      if (maxBx < 0) continue;
      const z0 = zC0 + bz * 2;
      const x0 = xC0 - maxBx * 2;
      const x1 = xC1 + maxBx * 2;
      g.box(x0, y0, z0, x1, y1, z0 + 1, fn);
    }
  }

  // 1. Stepped octagonal rosewood, brass & cobalt-velvet pedestal (y = 0..9, minY = 0)
  octPlinthTier(0, 1, 10, 14, rosewood);
  octPlinthTier(2, 3, 9, 13, brass);
  octPlinthTier(4, 5, 8, 11, rosewood);
  octPlinthTier(6, 7, 6, 8, darkEbony);
  octPlinthTier(8, 9, 5, 7, velvet);

  // Turned ebony & brass central baluster column (y = 10..27, welded into bottom of meridian hoop)
  g.box(xC0 - 2, 10, zC0 - 2, xC1 + 2, 13, zC1 + 2, darkEbony);
  g.box(xC0, 14, zC0, xC1, 21, zC1, darkEbony);
  g.box(xC0 - 2, 22, zC0 - 2, xC1 + 2, 23, zC1 + 2, brass);
  g.box(xC0, 24, zC0, xC1, 27, zC1, brass);

  // 2. Four orthogonal carved brass dragon-scroll support arms (100% 6-connected staircase overlap!)
  const armSteps = [
    [1, 3, 16, 19],
    [3, 5, 18, 23],
    [5, 7, 22, 27],
    [7, 9, 26, 33],
    [9, 11, 32, 39],
    [11, 12, 38, 49],
  ];
  for (const s of [-1, 1]) {
    for (const [r0, r1, y0, y1] of armSteps) {
      const xa0 = s < 0 ? xC0 - r1 * 2 : xC0 + r0 * 2;
      const xa1 = s < 0 ? xC1 - r0 * 2 : xC1 + r1 * 2;
      const za0 = s < 0 ? zC0 - r1 * 2 : zC0 + r0 * 2;
      const za1 = s < 0 ? zC1 - r0 * 2 : zC1 + r1 * 2;
      g.box(xa0, y0, zC0, xa1, y1, zC1, brass);
      g.box(xC0, y0, za0, xC1, y1, za1, brass);
    }
    // Welded dragon-volute curls protruding from r = 9..10 at y = 32..35
    const xCurl0 = s < 0 ? xC0 - 20 : xC0 + 18;
    const xCurl1 = s < 0 ? xC1 - 18 : xC1 + 20;
    const zCurl0 = s < 0 ? zC0 - 20 : zC0 + 18;
    const zCurl1 = s < 0 ? zC1 - 18 : zC1 + 20;
    g.box(xCurl0, 32, zC0, xCurl1, 35, zC1, brightGold);
    g.box(xC0, 32, zCurl0, xC1, 35, zCurl1, brightGold);
  }

  // 3. Horizontal graduated equatorial/horizon brass band at y = 48..49 (width >= 1.5 pairs so every step shares a face!)
  for (let bz = -13; bz <= 13; bz += 1) {
    for (let bx = -13; bx <= 13; bx += 1) {
      const r = Math.hypot(bx, bz);
      if (r < 11.2 || r > 13.3) continue;
      const isCardinal = bx === 0 || bz === 0 || Math.abs(bx) === Math.abs(bz);
      g.box(
        xC0 + bx * 2,
        yC0,
        zC0 + bz * 2,
        xC0 + bx * 2 + 1,
        yC1,
        zC0 + bz * 2 + 1,
        isCardinal ? brightGold : brass
      );
    }
  }

  // 4. Outer vertical prime-meridian brass hoop in XY plane (z = 32..33, r = 10.2..12.3 pairs) + zenith finial (y = 74..83)
  for (let by = -12; by <= 12; by += 1) {
    for (let bx = -12; bx <= 12; bx += 1) {
      const r = Math.hypot(bx, by);
      if (r < 10.2 || r > 12.3) continue;
      g.box(
        xC0 + bx * 2,
        yC0 + by * 2,
        zC0,
        xC0 + bx * 2 + 1,
        yC0 + by * 2 + 1,
        zC1,
        brass
      );
    }
  }
  g.box(xC0 - 2, 72, zC0 - 2, xC1 + 2, 75, zC1 + 2, brightGold);
  g.box(xC0, 76, zC0, xC1, 81, zC1, brightGold);
  g.box(xC0, 82, zC0, xC1, 83, zC1, copper);

  // 5. Orthogonal inner solstice-colure brass hoop in YZ plane (x = 32..33, r = 6.6..8.6 pairs)
  for (let by = -8; by <= 8; by += 1) {
    for (let bz = -8; bz <= 8; bz += 1) {
      const r = Math.hypot(bz, by);
      if (r < 6.5 || r > 8.6) continue;
      g.box(
        xC0,
        yC0 + by * 2,
        zC0 + bz * 2,
        xC1,
        yC0 + by * 2 + 1,
        zC0 + bz * 2 + 1,
        brass
      );
    }
  }
  g.box(xC0, yC0 + 14, zC0, xC1, yC0 + 22, zC1, brass);
  g.box(xC0, yC0 - 22, zC0, xC1, yC0 - 14, zC1, brass);

  // 6. Inner tilted copper zodiac ecliptic ring (supercovered 2x2x2 block path -> 100% 6-connected!)
  const eclPts = [];
  for (let i = 0; i <= 28; i += 1) {
    const a = (i / 28) * Math.PI * 2;
    eclPts.push([
      Math.round(Math.cos(a) * 9.5),
      Math.round(Math.sin(a) * 4.0),
      Math.round(Math.sin(a) * 9.5),
    ]);
  }
  for (let i = 0; i < 28; i += 1) {
    let [bx, by, bz] = eclPts[i];
    const [tx, ty, tz] = eclPts[i + 1];
    const col = i % 7 === 0 ? brightGold : copper;
    g.box(xC0 + bx * 2, yC0 + by * 2, zC0 + bz * 2, xC0 + bx * 2 + 1, yC0 + by * 2 + 1, zC0 + bz * 2 + 1, col);
    while (bx !== tx || by !== ty || bz !== tz) {
      if (bx !== tx) bx += tx > bx ? 1 : -1;
      else if (bz !== tz) bz += tz > bz ? 1 : -1;
      else if (by !== ty) by += ty > by ? 1 : -1;
      g.box(xC0 + bx * 2, yC0 + by * 2, zC0 + bz * 2, xC0 + bx * 2 + 1, yC0 + by * 2 + 1, zC0 + bz * 2 + 1, col);
    }
  }

  // 7. Equatorial cross-trunnion axles, 6-connected veinsilver polar axis, blazing solar core & orbiting lapis planet
  g.box(xC0 - 24, yC0, zC0, xC1 + 24, yC1, zC1, brass);
  g.box(xC0, yC0, zC0 - 24, xC1, yC1, zC1 + 24, brass);
  let prevPx = null;
  for (let s = -10; s <= 10; s += 1) {
    const px = xC0 + Math.round(s * 0.45) * 2;
    const py = yC0 + s * 2;
    g.box(px, py, zC0, px + 1, py + 1, zC1, veinsilver);
    if (prevPx !== null && prevPx !== px) {
      g.box(Math.min(prevPx, px), py, zC0, Math.max(prevPx, px) + 1, py + 1, zC1, veinsilver);
    }
    prevPx = px;
  }

  // Blazing gilded solar orb ('emissive_glow') + orbiting lapis planet welded via brass arm
  g.box(xC0 - 4, yC0 - 2, zC0 - 2, xC1 + 4, yC1 + 2, zC1 + 2, sunCore, 'emissive_glow');
  g.box(xC0 - 2, yC0 - 4, zC0 - 2, xC1 + 2, yC1 + 4, zC1 + 2, sunCore, 'emissive_glow');
  g.box(xC0 - 2, yC0 - 2, zC0 - 4, xC1 + 2, yC1 + 2, zC1 + 4, sunCore, 'emissive_glow');

  g.box(xC0 + 4, yC0, zC0 + 2, xC1 + 6, yC1, zC1 + 6, brass);
  g.box(xC0 + 6, yC0, zC0 + 6, xC1 + 8, yC1 + 2, zC1 + 8, lapis);

  return finish(id, g, ctx);
}

// 2. c11_col_dualsand_hourglass_timer — 金银双色流沙双联计时器
function buildDualsandHourglassTimer(id, ctx) {
  const vs = 0.0078;
  const g = grid(64, 78, 46, vs);
  const zC0 = 22;
  const zC1 = 23;

  const walnut = coarsePaint('timber', 0x4d301b, 12);
  const walnutLight = coarsePaint('endgrain', 0x875a36, 12);
  const brass = coarsePaint('metal', 0xd6a138, 12);
  const brightGold = coarsePaint('metal', 0xf5cc5c, 12);
  const copper = coarsePaint('metal', 0xb86234, 12);
  const clearGlass = coarsePaint('glaze', 0x9be8f5, 12);
  const goldSand = coarsePaint('glaze', 0xf7be36, 8);
  const cobaltSand = coarsePaint('glaze', 0x3574eb, 8);
  const silverSand = coarsePaint('metal', 0xdbe4ee, 8);

  // 1. Even-pair elongated hexagonal walnut frame plates with brass molding (y = 0..5 & 64..69)
  function buildHexFrame(y0, y1, fn) {
    for (let bz = -8; bz <= 8; bz += 1) {
      const cutPairs = Math.max(0, Math.floor((Math.abs(bz) - 4) / 2) * 2);
      const x0 = 6 + cutPairs * 2;
      const x1 = 57 - cutPairs * 2;
      const z0 = zC0 + bz * 2;
      g.box(x0, y0, z0, x1, y1, z0 + 1, fn);
    }
  }
  buildHexFrame(0, 3, walnut);
  buildHexFrame(4, 5, walnutLight);

  buildHexFrame(64, 65, brass);
  buildHexFrame(66, 69, walnut);

  // Front horological brass scale plaque on lower plinth
  g.box(22, 2, 38, 41, 3, 39, brightGold);

  // 2. Six turned 2x2 copper-and-brass baluster posts & top finials (y = 6..73)
  const posts = [
    [8, 22],
    [54, 22],
    [16, 8],
    [46, 8],
    [16, 36],
    [46, 36],
  ];
  for (const [px, pz] of posts) {
    g.box(px, 6, pz, px + 1, 9, pz + 1, brass);
    g.box(px, 10, pz, px + 1, 59, pz + 1, copper);
    g.box(px, 60, pz, px + 1, 63, pz + 1, brass);
    g.box(px, 70, pz, px + 1, 73, pz + 1, brightGold);
  }

  // Central brass waist bridge joining twin hourglass necks & side posts at y = 34..35
  g.box(8, 34, 20, 55, 35, 25, brass);

  // 3. Twin octagonal gourd hourglasses (4-cell quantized chamfer & clean 3-stage gourd curve for crisp LOD1!)
  function sculptGourdHourglass(xC0Bulb, isGoldenGlow) {
    const xC1Bulb = xC0Bulb + 1;
    for (let by = 3; by <= 31; by += 1) {
      const y0 = by * 2;
      const y1 = y0 + 1;
      const dBy = Math.abs(by - 17);
      let rPairs;
      if (dBy <= 1) {
        rPairs = 1;
      } else if (dBy <= 3) {
        rPairs = 2;
      } else if (dBy <= 12) {
        rPairs = 4;
      } else {
        rPairs = 3;
      }
      const cutPairs = rPairs === 4 ? 6 : rPairs * 2;

      for (let bz = -rPairs; bz <= rPairs; bz += 1) {
        const maxBx = Math.min(rPairs, cutPairs - Math.abs(bz));
        if (maxBx < 0) continue;
        const z0 = zC0 + bz * 2;
        const z1 = z0 + 1;
        const x0 = xC0Bulb - maxBx * 2;
        const x1 = xC1Bulb + maxBx * 2;

        if (by === 3 || by === 31) {
          g.box(x0, y0, z0, x1, y1, z1, brass);
          continue;
        }
        if (by === 17) {
          g.box(x0, y0, z0, x1, y1, z1, brightGold);
          continue;
        }

        if (isGoldenGlow && ((by >= 4 && by <= 9) || (by >= 18 && by <= 21))) {
          g.box(x0, y0, z0, x1, y1, z1, goldSand, 'emissive_glow');
          continue;
        }
        if (!isGoldenGlow && by >= 4 && by <= 11) {
          g.box(x0, y0, z0, x1, y1, z1, by >= 10 ? silverSand : cobaltSand);
          continue;
        }
        if (!isGoldenGlow && by >= 18 && by <= 20) {
          g.box(x0, y0, z0, x1, y1, z1, silverSand);
          continue;
        }
        g.box(x0, y0, z0, x1, y1, z1, clearGlass);
      }
    }
  }

  sculptGourdHourglass(20, true);
  sculptGourdHourglass(42, false);

  return finish(id, g, ctx);
}

// 3. c11_col_bluewhite_floral_meiping — 青花缠枝莲纹梅瓶
function buildBluewhiteFloralMeiping(id, ctx) {
  const vs = 0.0056;
  const g = grid(84, 124, 84, vs);
  const zitan = paint('timber', 0x36191d);
  const brass = paint('metal', 0xd6a138);
  const porcelain = coarsePaint('glaze', 0xf3f6fc, 2);
  const cobaltDeep = paint('glaze', 0x1b3fa8);
  const cobaltMid = paint('glaze', 0x4579e6);
  const plumWood = paint('timber', 0x42291d);
  const blossomRed = paint('silk', 0xe03e52);
  const stamenGold = paint('glaze', 0xffd44d);

  // Openwork carved Zitan 5-legged display stand (cx=42, cz=42, y=0..16)
  // Grounded carved floral base hoop y=0..3 + 5 cabriole legs rising to tabletop y=12..16
  for (let i = 0; i < 40; i += 1) {
    const a0 = (i / 40) * Math.PI * 2;
    const a1 = ((i + 1) / 40) * Math.PI * 2;
    strand(
      g,
      [
        [42 + Math.cos(a0) * 19, 1, 42 + Math.sin(a0) * 19],
        [42 + Math.cos(a1) * 19, 1, 42 + Math.sin(a1) * 19],
      ],
      zitan,
      1.8
    );
  }
  for (let k = 0; k < 5; k += 1) {
    const a = (k / 5) * Math.PI * 2;
    const p = (r, y) => [42 + Math.cos(a) * r, y, 42 + Math.sin(a) * r];
    strand(g, [p(19, 1), p(22, 7), p(18, 13)], zitan, 2.2);
  }
  turnBody(g, 42, 42, [[12, 20], [15, 18], [16, 16]], zitan);
  turnBody(g, 42, 42, [[13, 19.2], [14, 19.2]], brass);

  // High-shouldered slender porcelain Meiping vase (y=16..92) with painted cobalt scrolling lotus bands
  const meipingProfile = [
    [16, 13.5],
    [24, 15.0],
    [38, 18.5],
    [54, 23.5],
    [68, 26.5],
    [78, 24.0],
    [85, 15.0],
    [88, 7.5],
    [92, 9.2],
  ];
  for (let i = 1; i < meipingProfile.length; i += 1) {
    const [y0, r0] = meipingProfile[i - 1];
    const [y1, r1] = meipingProfile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      const rSq = r * r;
      const inSq = Math.max(0, r - 3.2) ** 2;
      const rSnap = Math.round(r);
      const rSnapSq = rSnap * rSnap;
      const hollowMouth = y >= 89;
      for (let dz = -28; dz <= 28; dz += 1) {
        for (let dx = -28; dx <= 28; dx += 1) {
          const d2 = dx * dx + dz * dz;
          if (d2 <= rSnapSq && (!hollowMouth || d2 >= 16)) {
            const ang = Math.atan2(dz, dx) + Math.PI;
            const petalBand = y >= 18 && y <= 28 && Math.sin(ang * 8) > 0.1;
            const cloudCollar = y >= 72 && y <= 84 && Math.cos(ang * 6 + (y - 72) * 0.25) > 0.0;
            const vineWave = Math.abs(y - (52 + Math.sin(ang * 4) * 9)) < 2.2;
            const lotusBloom =
              Math.hypot(((ang * 4) % (Math.PI * 2)) - Math.PI, (y - 52) * 0.18) < 1.05;
            let fn = porcelain;
            if (y === 17 || y === 31 || y === 71 || y === 89) fn = cobaltDeep;
            else if (lotusBloom || cloudCollar) fn = cobaltDeep;
            else if (vineWave || petalBand) fn = cobaltMid;
            g.set(42 + dx, y, 42 + dz, fn(42 + dx, y, 42 + dz));
          }
        }
      }
    }
  }

  // Gnarled winter plum branch & crimson blossoms emerging from narrow vase mouth (y=88..119)
  strand(
    g,
    [
      [42, 83, 42],
      [45, 92, 43],
      [44, 99, 43],
      [51, 108, 46],
      [61, 117, 49],
    ],
    plumWood,
    1.7
  );
  strand(
    g,
    [
      [45, 101, 44],
      [34, 109, 40],
      [27, 115, 38],
    ],
    plumWood,
    1.4
  );
  for (const [bx, by, bz] of [
    [54, 111, 47],
    [62, 118, 49],
    [33, 110, 40],
    [27, 116, 38],
    [46, 105, 47],
  ]) {
    g.ellipsoid(bx, by, bz, 3.6, 3.2, 3.6, blossomRed);
    g.set(bx, by + 2, bz + 1, stamenGold, 'emissive_glow');
  }

  return finish(id, g, ctx);
}

// 4. c11_col_giltframe_seascape_oil — 鎏金画框海景帆船油画架
function buildGiltframeSeascapeOil(id, ctx) {
  const vs = 0.0058;
  const g = grid(102, 108, 76, vs);
  const beech = paint('timber', 0x9c7246);
  const darkWalnut = paint('timber', 0x4f311c);
  const velvet = paint('silk', 0x781e28);
  const giltDeep = paint('metal', 0xc79232);
  const giltBright = paint('metal', 0xf5cd64);
  const deepSea = paint('glaze', 0x0e6787);
  const seaCrest = coarsePaint('plaster', 0xe6f7fa, 2);
  const sunsetOrange = coarsePaint('plaster', 0xe86c2c, 2);
  const sunsetGold = paint('glaze', 0xfcd34d);
  const skyAzure = coarsePaint('plaster', 0x3b78c9, 2);
  const hullWood = paint('timber', 0x5c361e);
  const sailWhite = coarsePaint('plaster', 0xf7f5ef, 2);

  buildRectPlinth(g, 10, 91, 10, 66, darkWalnut, beech, giltDeep, velvet);

  // Tabletop beechwood A-frame easel: two angled front legs, central mast, rear hinged strut & tray shelf
  strand(g, [[28, 6, 48], [36, 98, 32]], beech, 2.2);
  strand(g, [[73, 6, 48], [65, 98, 32]], beech, 2.2);
  strand(g, [[50, 6, 46], [50, 103, 30]], beech, 2.2);
  // Rear hinged A-frame support leg anchored onto rear of plinth
  strand(g, [[50, 90, 32], [50, 6, 16]], darkWalnut, 2.2);
  strand(g, [[50, 34, 24], [50, 34, 41]], darkWalnut, 1.6);
  // Horizontal pegged easel ledge shelf (y=20..24) & top clamp block (y=94..99)
  g.box(16, 20, 42, 85, 24, 53, darkWalnut);
  g.box(46, 93, 30, 55, 99, 40, darkWalnut);

  // Tilted baroque carved gilt frame & 3D impasto seascape canvas (y=24..93, tilted -0.18 in Z per Y)
  for (let sy = 0; sy <= 68; sy += 1) {
    const py = 24 + sy;
    const pz = Math.round(49 - sy * 0.18);
    for (let px = 18; px <= 83; px += 1) {
      const bx = Math.min(px - 18, 83 - px);
      const by = Math.min(sy, 68 - sy);
      const border = Math.min(bx, by);
      if (border < 8) {
        // Thick relief-carved gilded baroque frame with stepped ogee profile & corner acanthus bosses
        const corner = bx < 9 && by < 9;
        const ridge = border === 2 || border === 6 || corner;
        const depth = ridge ? 4 : 3;
        const fn = ridge ? giltBright : giltDeep;
        g.box(px, py, pz - 2, px, py, pz + depth, fn);
      } else {
        // Canvas backing + impasto oil seascape zones
        g.box(px, py, pz - 1, px, py, pz + 1, darkWalnut);
        let paintFn = skyAzure;
        let bump = 0;
        const wave1 = 15 + Math.round(2.5 * Math.sin(px * 0.22));
        const wave2 = 22 + Math.round(2.0 * Math.cos(px * 0.18));
        if (sy <= wave1) {
          paintFn = Math.abs(sy - wave1) <= 1 ? seaCrest : deepSea;
          bump = Math.abs(sy - wave1) <= 1 ? 2 : 1;
        } else if (sy <= wave2) {
          paintFn = Math.abs(sy - wave2) <= 1 ? seaCrest : deepSea;
          bump = 1;
        } else if (sy <= 36) {
          // Setting sun orb on left horizon (cx=35, sy=29)
          const sunD = Math.hypot(px - 35, sy - 29);
          paintFn = sunD <= 6.5 ? sunsetGold : sunsetOrange;
          bump = sunD <= 6.5 ? 2 : 0;
        } else if (sy <= 48) {
          paintFn = (Math.floor(px / 5) + Math.floor(sy / 3)) % 3 === 0 ? sunsetGold : sunsetOrange;
        } else {
          paintFn = sy < 54 && (px + sy) % 7 < 2 ? sunsetGold : skyAzure;
        }
        g.box(px, py, pz + 1, px, py, pz + 2 + bump, paintFn);
      }
    }
  }

  // Sculpted 3D bas-relief three-masted clipper ship breaking through impasto waves on right-center!
  for (let hx = 46; hx <= 69; hx += 1) {
    const hullH = hx < 50 || hx > 66 ? 5 : 4;
    const py = 24 + 21;
    const pz = Math.round(49 - 21 * 0.18);
    g.box(hx, py, pz + 2, hx, py + hullH, pz + 5, hullWood);
  }
  // Bowsprit & three billowing 3D white square-rigged sail masts on canvas surface
  const shipSpecs = [
    [51, 28, 47, 4],
    [58, 28, 53, 5],
    [64, 28, 45, 4],
  ];
  for (const [mx, sy0, sy1, halfW] of shipSpecs) {
    for (let sy = sy0; sy <= sy1; sy += 1) {
      const py = 24 + sy;
      const pz = Math.round(49 - sy * 0.18);
      const belly = Math.round(1.6 * Math.sin(((sy - sy0) / (sy1 - sy0)) * Math.PI));
      g.box(mx - halfW, py, pz + 3, mx + halfW, py, pz + 4 + belly, sailWhite);
    }
  }

  return finish(id, g, ctx);
}

// 5. c11_col_amber_butterfly_frame — 金珀凤蝶博物标本展匣
function buildAmberButterflyFrame(id, ctx) {
  const vs = 0.0055;
  const g = grid(98, 96, 66, vs);
  const walnut = paint('timber', 0x3f2415);
  const cork = coarsePaint('endgrain', 0xc29864, 2);
  const brass = paint('metal', 0xdba638);
  const glass = paint('glaze', 0xa6ecf7);
  const velvetBody = paint('silk', 0x1c1d24);
  const morphoDeep = paint('glaze', 0x173da6);
  const morphoBright = paint('glaze', 0x34a4f5);
  const goldSpot = paint('glaze', 0xffcf38);
  const honeyAmber = paint('glaze', 0xe5901a);
  const parchment = coarsePaint('plaster', 0xf2e5c6, 2);

  buildRectPlinth(g, 10, 87, 12, 54, walnut, cork, brass, null);

  // Rear easel prop block & upright deep-walnut shadowbox specimen case (x=14..83, y=6..88, z=22..38)
  g.box(42, 6, 14, 55, 48, 23, walnut);
  g.box(14, 6, 22, 83, 88, 38, walnut);
  // Hollow shadowbox interior & warm cork mounting board at z=27..29
  g.clearBox(19, 11, 27, 78, 83, 39);
  g.box(19, 11, 26, 78, 83, 29, cork);
  // Protective glass front bezel rim along inner perimeter
  for (const x of [19, 20, 77, 78]) g.box(x, 11, 36, x, 83, 37, glass);
  for (const y of [11, 12, 82, 83]) g.box(19, y, 36, 78, y, 37, glass);

  // Four chased L-shaped brass corner protectors & top hanging loop
  for (const [cx, dx] of [[13, 1], [84, -1]]) {
    for (const [cy, dy] of [[6, 1], [88, -1]]) {
      g.box(cx, cy, 21, cx + dx * 9, cy + dy * 3, 39, brass);
      g.box(cx, cy, 21, cx + dx * 3, cy + dy * 9, 39, brass);
    }
  }
  strand(g, [[44, 88, 30], [48, 93, 30], [53, 88, 30]], brass, 1.1);

  // Pinned 3D blue-and-gold swallowtail morpho butterfly poised with lifted wings (center x=48, y=50)
  g.box(47, 36, 29, 50, 62, 33, velvetBody);
  g.set(48, 52, 34, brass);
  // Sweeping antennae
  strand(g, [[47, 62, 32], [42, 72, 34], [39, 75, 35]], velvetBody, 0);
  strand(g, [[50, 62, 32], [55, 72, 34], [58, 75, 35]], velvetBody, 0);

  // Sculpted 3D forewings & swallowtail hindwings lifting forward in Z (z=30 -> 35)
  for (const side of [-1, 1]) {
    const cx = side < 0 ? 47 : 50;
    // Broad upper forewing (span u=1..24)
    for (let u = 1; u <= 23; u += 1) {
      const liftZ = 30 + Math.round((u / 23) * 4);
      const yTop = 52 + Math.round(Math.sin((u / 23) * Math.PI * 0.85) * 21);
      const yBot = 46 - Math.round(Math.sin((u / 23) * Math.PI) * 5);
      for (let py = yBot; py <= yTop; py += 1) {
        const edge = py >= yTop - 2 || u >= 21 || py <= yBot + 1;
        const goldEye = Math.hypot(u - 15, py - 60) <= 3.0 || Math.hypot(u - 9, py - 55) <= 2.2;
        const fn = edge ? velvetBody : goldEye ? goldSpot : u < 12 ? morphoBright : morphoDeep;
        g.box(cx + side * u, py, liftZ, cx + side * u, py, liftZ + 1, fn, goldEye ? 'emissive_glow' : 1);
      }
    }
    // Lower tailed hindwing (span u=1..17, y=24..47) + swallowtail spur
    for (let u = 1; u <= 16; u += 1) {
      const liftZ = 30 + Math.round((u / 16) * 3);
      const yTop = 47;
      const yBot = 31 - Math.round(Math.sin((u / 16) * Math.PI) * 7);
      for (let py = yBot; py <= yTop; py += 1) {
        const edge = py <= yBot + 2 || u >= 15;
        const goldEye = Math.hypot(u - 10, py - 36) <= 2.5;
        const fn = edge ? velvetBody : goldEye ? goldSpot : morphoBright;
        g.box(cx + side * u, py, liftZ, cx + side * u, py, liftZ + 1, fn, goldEye ? 'emissive_glow' : 1);
      }
    }
    strand(
      g,
      [
        [cx + side * 11, 27, 32],
        [cx + side * 13, 19, 33],
      ],
      velvetBody,
      1.1
    );
  }

  // Honey-amber resin specimen cabochon & parchment naturalist label in lower corners
  g.ellipsoid(27, 19, 31, 5.5, 4.5, 2.5, honeyAmber, 'emissive_glow');
  g.box(56, 14, 29, 75, 22, 31, parchment);
  strand(g, [[59, 18, 31], [72, 18, 31]], velvetBody, 0);

  return finish(id, g, ctx);
}

// 6. c11_col_miniature_ship_bottle — 瓶中微缩三桅远洋帆船
function buildMiniatureShipBottle(id, ctx) {
  const vs = 0.0078;
  const g = grid(76, 50, 38, vs);
  // Even-block cylinder axis [y=26..27, z=18..19] for 1:1 LOD1 2x2x2 alignment
  const yC0 = 26;
  const yC1 = 27;
  const zC0 = 18;
  const zC1 = 19;

  const oak = coarsePaint('timber', 0x6b4428, 12);
  const darkOak = coarsePaint('timber', 0x3e2415, 12);
  const brass = coarsePaint('metal', 0xd9a638, 12);
  const bottleGlass = coarsePaint('glaze', 0x8be8f7, 12);
  const resinSea = coarsePaint('glaze', 0x126e94, 10);
  const waveFoam = coarsePaint('plaster', 0xe8f8fc, 8);
  const hullMahogany = coarsePaint('timber', 0x7d3b24, 10);
  const sailCream = coarsePaint('plaster', 0xf7f2e4, 10);
  const cork = coarsePaint('endgrain', 0xb88f5a, 8);
  const waxRed = coarsePaint('glaze', 0xc4252b, 8);

  // 1. Stepped dark-oak & warm-oak nautical display plinth (y = 0..3, minY = 0) + brass corner trim & plaque
  g.box(4, 0, 6, 67, 1, 31, darkOak);
  g.box(6, 2, 8, 65, 3, 29, oak);
  for (const fx of [4, 64]) {
    for (const fz of [6, 28]) {
      g.box(fx, 0, fz, fx + 3, 3, fz + 3, brass);
    }
  }
  g.box(28, 2, 30, 43, 3, 31, brass);

  // 2. Twin U-shaped carved dark-oak & brass saddle chocks cradling bottle belly (x = 16..19 and x = 46..49)
  for (const sx of [16, 46]) {
    g.box(sx, 4, 8, sx + 3, 15, 29, darkOak);
    g.box(sx, 14, 8, sx + 3, 17, 11, brass);
    g.box(sx, 14, 26, sx + 3, 17, 29, brass);
  }

  // 3. Horizontally laid blown-glass bottle (x = 6..57, rPairs = 7 -> y = 12..41, z = 4..33) with wide front viewing window
  for (let bx = 3; bx <= 28; bx += 1) {
    const x0 = bx * 2;
    const x1 = x0 + 1;
    let rPairs = 7;
    if (bx === 3) rPairs = 5;
    else if (bx === 4) rPairs = 6;
    else if (bx === 27) rPairs = 6;
    else if (bx === 28) rPairs = 4;

    const cutPairs = rPairs + 3;
    // Solid end-wall at base (bx=3..4) and shoulder transitions (bx=26..28) so stepped radii overlap 6-connectedly!
    const isSolidCap = bx <= 4 || bx === 28;
    const isShoulderOverlap = bx === 5 || bx === 26 || bx === 27;
    const hasWindow = bx >= 7 && bx <= 25;

    for (let by = -rPairs; by <= rPairs; by += 1) {
      for (let bz = -rPairs; bz <= rPairs; bz += 1) {
        const manhattan = Math.abs(by) + Math.abs(bz);
        if (manhattan > cutPairs) continue;
        const isOuterShell =
          isSolidCap ||
          (isShoulderOverlap
            ? Math.abs(by) >= rPairs - 1 || Math.abs(bz) >= rPairs - 1 || manhattan >= cutPairs - 2
            : Math.abs(by) === rPairs || Math.abs(bz) === rPairs || manhattan >= cutPairs - 1);
        if (!isOuterShell) continue;

        // Open front viewing window on +Z so the miniature 3-masted galleon & sea swell are 100% legible!
        if (hasWindow && bz >= 3 && by >= -2 && by <= 5) continue;

        g.box(
          x0,
          yC0 + by * 2,
          zC0 + bz * 2,
          x1,
          yC0 + by * 2 + 1,
          zC0 + bz * 2 + 1,
          bottleGlass
        );
      }
    }
  }

  // Bottle glass neck (bx = 29..31), flanged glass lip (bx = 31), cork plug (bx = 32) & crimson sealing wax (bx = 33..34)
  for (let bx = 29; bx <= 34; bx += 1) {
    const x0 = bx * 2;
    const x1 = x0 + 1;
    const rPairs = bx === 31 ? 3 : 2;
    const cutPairs = rPairs === 3 ? 4 : 3;
    const fn = bx <= 31 ? bottleGlass : bx === 32 ? cork : waxRed;
    for (let by = -rPairs; by <= rPairs; by += 1) {
      const maxBz = Math.min(rPairs, cutPairs - Math.abs(by));
      if (maxBz < 0) continue;
      g.box(
        x0,
        yC0 + by * 2,
        zC0 - maxBz * 2,
        x1,
        yC0 + by * 2 + 1,
        zC1 + maxBz * 2,
        fn
      );
    }
  }

  // 4. Rolling cobalt-resin ocean bed & whitecap wave crests inside lower bottle (x = 8..53, y = 14..19)
  g.box(8, 14, 10, 53, 17, 27, resinSea);
  for (let bx = 5; bx <= 25; bx += 1) {
    const isCrest = bx % 4 === 0;
    g.box(
      bx * 2,
      18,
      10,
      bx * 2 + 1,
      19,
      27,
      isCrest ? waveFoam : resinSea
    );
  }

  // 5. Miniature three-masted mahogany galleon sailing inside the bottle (x = 14..49, z = 16..21)
  g.box(16, 18, 16, 47, 23, 21, hullMahogany);
  g.box(14, 20, 16, 19, 25, 21, hullMahogany);
  g.box(44, 20, 16, 49, 25, 21, hullMahogany);
  g.box(18, 22, 16, 45, 23, 21, oak);
  // Bowsprit welded to bow forecastle (x = 48..55, y = 24..25)
  g.box(48, 24, zC0, 55, 25, zC1, oak);

  // Three tall masts with lower main course, upper topsails & crimson masthead pennants
  const masts = [
    { x0: 20, topY: 35, halfZPairs: 2 },
    { x0: 30, topY: 37, halfZPairs: 2 },
    { x0: 40, topY: 35, halfZPairs: 2 },
  ];
  for (const m of masts) {
    g.box(m.x0, 22, zC0, m.x0 + 1, m.topY, zC1, darkOak);
    g.box(
      m.x0 + 2,
      26,
      zC0 - m.halfZPairs * 2,
      m.x0 + 3,
      29,
      zC1 + m.halfZPairs * 2,
      sailCream
    );
    g.box(m.x0, 26, zC0, m.x0 + 3, 29, zC1, sailCream);
    g.box(
      m.x0 + 2,
      32,
      zC0 - (m.halfZPairs - 1) * 2,
      m.x0 + 3,
      m.topY - 1,
      zC1 + (m.halfZPairs - 1) * 2,
      sailCream
    );
    g.box(m.x0, 32, zC0, m.x0 + 3, m.topY - 1, zC1, sailCream);
    g.box(m.x0 - 2, m.topY, zC0, m.x0 + 1, m.topY + 1, zC1, waxRed);
  }

  return finish(id, g, ctx);
}

// 7. c11_col_obsidian_winged_lion — 黑曜石金翼守护雄狮雕像
function buildObsidianWingedLion(id, ctx) {
  const vs = 0.0058;
  const g = grid(94, 106, 106, vs);
  const whiteMarble = paint('ashlar', 0xeae6dc);
  const cloudStone = paint('tile', 0xc7c0b2);
  const obsidian = coarsePaint('glaze', 0x1d2029, 2);
  const obsidianHighlight = paint('metal', 0x353b47);
  const goldTrim = paint('metal', 0xebba42);
  const garnetEye = paint('glaze', 0xf03a3a);

  // Carved white-marble Sumeru pedestal with waisted cloud-scroll relief (x=16..77, z=14..91, y=0..22)
  g.box(16, 0, 14, 77, 7, 91, whiteMarble);
  g.box(21, 7, 19, 72, 14, 86, cloudStone);
  g.box(18, 14, 16, 75, 21, 89, whiteMarble);
  relief(g, 25, 8, 86, 43, 6, goldTrim);

  // Seated muscular obsidian lion haunches, rear paws, broad chest & right foreleg (y=21..62)
  // Rear haunches & paws (z=26..48)
  g.ellipsoid(35, 30, 36, 9, 10, 12, obsidian);
  g.ellipsoid(58, 30, 36, 9, 10, 12, obsidian);
  g.box(28, 21, 36, 39, 26, 52, obsidianHighlight);
  g.box(54, 21, 36, 65, 26, 52, obsidianHighlight);
  // Sloping back & broad upright lion chest (z=34..68, y=28..64)
  strand(g, [[46, 33, 34], [46, 46, 52], [46, 58, 63]], obsidian, 12.5);
  // Planted right foreleg (x=32..41, z=62..74)
  strand(g, [[37, 52, 62], [36, 23, 69]], obsidian, 4.5);
  g.box(31, 21, 66, 41, 26, 77, obsidianHighlight);

  // Left forepaw raised & pressing atop a chased gilded celestial orb (cx=58, cy=30, cz=73)!
  g.ellipsoid(58, 29, 73, 8.0, 8.0, 8.0, goldTrim);
  strand(g, [[55, 52, 62], [58, 41, 70], [58, 36, 73]], obsidian, 4.2);
  g.box(53, 35, 69, 63, 39, 78, obsidianHighlight);

  // Sculpted layered obsidian mane, roaring lion head & glowing garnet eyes (y=58..88, z=56..84)
  g.ellipsoid(46, 70, 63, 15, 15, 13, obsidianHighlight);
  g.ellipsoid(46, 72, 73, 10, 10, 10, obsidian);
  // Roaring open muzzle & lower jaw
  g.box(40, 69, 78, 52, 76, 86, obsidian);
  g.box(41, 63, 76, 51, 67, 84, obsidianHighlight);
  g.box(42, 67, 82, 43, 70, 84, whiteMarble);
  g.box(49, 67, 82, 50, 70, 84, whiteMarble);
  // Glowing garnet eyes & golden brow diadem
  g.box(39, 75, 81, 42, 77, 83, garnetEye, 'emissive_glow');
  g.box(50, 75, 81, 53, 77, 83, garnetEye, 'emissive_glow');
  strand(g, [[37, 80, 69], [46, 84, 73], [55, 80, 69]], goldTrim, 1.5);

  // S-curved tufted tail rising at rear (z=18..30)
  strand(g, [[46, 28, 28], [46, 42, 20], [49, 56, 23]], obsidian, 2.5);
  g.ellipsoid(49, 58, 23, 4.0, 5.0, 4.0, goldTrim);

  // Grand swept-back obsidian wings edged with gilded feather primaries on both flanks!
  for (const side of [-1, 1]) {
    const rootX = 46 + side * 11;
    for (let f = 0; f < 6; f += 1) {
      const spreadX = rootX + side * (8 + f * 3);
      const tipY = 66 + f * 6;
      const tipZ = 50 - f * 5;
      strand(
        g,
        [
          [rootX, 52 + f * 2, 56 - f * 2],
          [rootX + side * (5 + f * 2), 60 + f * 4, 48 - f * 3],
          [spreadX, tipY, tipZ],
        ],
        obsidian,
        2.4
      );
      // Gilded feather edge tip along the trailing wing crest
      strand(
        g,
        [
          [rootX + side * (6 + f * 2), 62 + f * 4, 46 - f * 3],
          [spreadX + side * 2, tipY + 3, tipZ - 2],
        ],
        goldTrim,
        1.5
      );
    }
  }

  return finish(id, g, ctx);
}

// 8. c11_col_redcoral_jade_pedestal — 红珊瑚枝白玉山子盆景座
function buildRedcoralJadePedestal(id, ctx) {
  const vs = 0.0056;
  const g = grid(98, 116, 84, vs);
  const whiteJade = paint('ashlar', 0xedf2ee);
  const celadonBasin = paint('glaze', 0x82bfb0);
  const waveJade = paint('glaze', 0x2f8773);
  const foamJade = coarsePaint('plaster', 0xd6f5ec, 2);
  const bloodCoral = paint('glaze', 0xc91c2b);
  const brightCoral = paint('glaze', 0xf2464e);
  const shellNacre = paint('glaze', 0xe8d5dc);
  const pearl = paint('glaze', 0xfaf8f5);
  const gilt = paint('metal', 0xdba638);

  // Carved white-jade Sumeru lotus basin with 4 corner ruyi feet (x=18..79, z=18..65, y=0..22)
  for (const fx of [20, 71]) {
    for (const fz of [20, 57]) {
      g.box(fx, 0, fz, fx + 6, 5, fz + 6, whiteJade);
    }
  }
  buildOctPlinth(g, 48, 42, 3, 9, 29, whiteJade);
  buildOctPlinth(g, 48, 42, 9, 14, 24, celadonBasin);
  buildOctPlinth(g, 48, 42, 14, 21, 30, whiteJade);
  relief(g, 36, 15, 65, 24, 5, gilt);

  // Craggy emerald-jadeite sea-wave & reef mountain rising from basin bowl (y=20..42)
  g.ellipsoid(48, 25, 42, 23, 6, 17, waveJade);
  g.ellipsoid(39, 31, 40, 12, 8, 10, waveJade);
  g.ellipsoid(58, 29, 44, 11, 7, 9, celadonBasin);
  strand(g, [[29, 25, 48], [38, 34, 46], [46, 37, 43]], foamJade, 2.2);

  // Naturally forking crimson blood-coral tree spreading gracefully up to y=110
  const coralBranches = [
    // Main trunk
    [[48, 30, 42], [47, 50, 42], [51, 72, 43], [57, 94, 44], [61, 109, 43], 3.2, bloodCoral],
    // Major left primary bough
    [[47, 48, 42], [35, 62, 40], [25, 80, 39], [20, 98, 41], 2.6, bloodCoral],
    // Left secondary twigs
    [[35, 62, 40], [29, 72, 49], [26, 84, 53], 1.8, brightCoral],
    [[25, 80, 39], [32, 94, 35], [35, 105, 34], 1.7, brightCoral],
    // Center crown fork
    [[51, 72, 43], [44, 88, 46], [42, 104, 48], 2.0, brightCoral],
    // Right spreading bough
    [[49, 58, 42], [63, 70, 41], [74, 86, 40], [78, 99, 42], 2.3, bloodCoral],
    // Right secondary twigs
    [[63, 70, 41], [68, 82, 50], [71, 92, 54], 1.7, brightCoral],
    [[57, 94, 44], [67, 103, 38], 1.6, brightCoral],
  ];
  for (const seg of coralBranches) {
    const col = seg[seg.length - 1];
    const rad = seg[seg.length - 2];
    const pts = seg.slice(0, -2);
    strand(g, pts, col, rad);
  }

  // Open pearl-clam shell cradling a luminous white pearl on front-right jade wave shelf (cx=62, cy=28, cz=52)
  g.ellipsoid(62, 26, 52, 6.5, 2.2, 5.5, shellNacre);
  g.ellipsoid(62, 31, 49, 6.0, 4.5, 2.0, shellNacre);
  g.ellipsoid(62, 29, 52, 3.0, 3.0, 3.0, pearl, 'emissive_glow');

  return finish(id, g, ctx);
}

// 9. c11_col_veinsilver_star_planis — 脉银转盘活动星图仪
function buildVeinsilverStarPlanis(id, ctx) {
  const vs = 0.0056;
  const g = grid(98, 104, 84, vs);
  const ebony = paint('timber', 0x201d24);
  const brass = paint('metal', 0xd6a138);
  const copper = paint('metal', 0xb86234);
  const veinsilver = paint('metal', 0xdce5f0);
  const silverDark = paint('metal', 0x94a3b5);
  const lapis = paint('glaze', 0x1b3da6);
  const starGold = paint('glaze', 0xffd54f);

  // Tripod scroll-footed brass observatory pedestal (cx=49, cz=42, y=0..28)
  turnBody(g, 49, 42, [[0, 24], [4, 22], [7, 16]], ebony);
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 2;
    strand(
      g,
      [
        [49 + Math.cos(a) * 24, 2, 42 + Math.sin(a) * 24],
        [49 + Math.cos(a) * 14, 12, 42 + Math.sin(a) * 14],
        [49, 24, 42],
      ],
      brass,
      2.2
    );
  }
  turnBody(g, 49, 42, [[7, 7], [26, 5.5], [30, 8]], brass);
  // Curved brass Y-cradle trunnion bracket bolted directly into rear & side pivot lugs of inclined disc
  for (let i = -18; i <= 18; i += 1) {
    const by = 29 + Math.round((i * i) * 0.07);
    g.box(49 + i - 1, by, 38, 49 + i + 1, by + 4, 46, copper);
  }
  strand(g, [[31, 51, 42], [31, 61, 43]], brass, 2.2);
  strand(g, [[67, 51, 42], [67, 61, 43]], brass, 2.2);
  strand(g, [[49, 28, 42], [49, 46, 56]], brass, 2.4);

  // Inclined 45-degree ebony & brass-bezel planisphere disc + rotatable Veinsilver 28-mansion star wheel!
  // Disc center at (49, 62, 44), normal tilted (+Z, +Y): u along X, v along (-0.707*Z, +0.707*Y)
  for (let v = -35; v <= 35; v += 1) {
    for (let u = -35; u <= 35; u += 1) {
      const d = Math.hypot(u, v);
      if (d <= 35) {
        const px = 49 + u;
        const py = Math.round(62 + v * 0.72);
        const pz = Math.round(44 - v * 0.68);
        // Back ebony plate & outer graduated brass degree bezel (30..35)
        g.box(px, py - 2, pz - 2, px, py, pz, d > 30 ? brass : ebony);
        if (d <= 30) {
          // Lapis-lazuli night sky bed inlaid with rotatable Veinsilver 28-mansion sector wheel!
          const ang = Math.atan2(v, u) + Math.PI;
          const sectorSpoke = Math.abs(((ang * 14) / Math.PI) % 2 - 1) < 0.14 && d > 11;
          const silverTrack = Math.abs(d - 27) < 1.8 || Math.abs(d - 18) < 1.5 || Math.abs(d - 9) < 1.4;
          const fn = silverTrack ? veinsilver : sectorSpoke ? silverDark : lapis;
          g.box(px, py, pz, px, py + 1, pz + 2, fn);
        }
      }
    }
  }

  // Glowing golden major constellation nodes inlaid on the tilted star face
  for (const [u, v] of [[-14, 10], [-6, 14], [5, 11], [15, 16], [-12, -13], [11, -11], [0, 22]]) {
    const px = 49 + u;
    const py = Math.round(62 + v * 0.72) + 1;
    const pz = Math.round(44 - v * 0.68) + 2;
    g.box(px - 1, py, pz, px + 1, py + 1, pz + 1, starGold, 'emissive_glow');
  }

  // Pivoting diagonal brass alidade rule & miniature sighting scope barrel pinned across disc center!
  const alidadeA = [49 - 26, Math.round(62 - 16 * 0.72) + 2, Math.round(44 + 16 * 0.68) + 4];
  const alidadeB = [49 + 26, Math.round(62 + 16 * 0.72) + 2, Math.round(44 - 16 * 0.68) + 4];
  strand(g, [alidadeA, alidadeB], brass, 1.6);
  // Sighting peep-scope mounted atop center pivot
  const scopeA = [49 - 12, Math.round(62 - 7 * 0.72) + 5, Math.round(44 + 7 * 0.68) + 6];
  const scopeB = [49 + 12, Math.round(62 + 7 * 0.72) + 5, Math.round(44 - 7 * 0.68) + 6];
  strand(g, [scopeA, scopeB], copper, 2.2);
  g.ellipsoid(49, 64, 48, 3.2, 3.2, 3.2, veinsilver);

  return finish(id, g, ctx);
}

// 10. c11_col_tricolor_camel_figurine — 三彩载乐丝路骆驼陶俑
function buildTricolorCamelFigurine(id, ctx) {
  const vs = 0.0058;
  const g = grid(86, 116, 110, vs);
  const bisqueClay = coarsePaint('plaster', 0xa67c5e, 2);
  const sancaiAmber = coarsePaint('glaze', 0xdf8d1a, 2);
  const sancaiCream = coarsePaint('glaze', 0xf4ede0, 2);
  const sancaiGreen = coarsePaint('glaze', 0x268754, 2);
  const rugCrimson = paint('silk', 0x99242c);
  const rugCobalt = paint('silk', 0x20429c);
  const pearwood = paint('timber', 0x9c6234);
  const brass = paint('metal', 0xdba638);
  const darkEye = paint('glaze', 0x201b1a);

  // Flowing Sancai tri-color drip-glaze shader blending amber, cream & emerald
  const triGlaze = (x, y, z) => {
    const drip = Math.sin(x * 0.22 + z * 0.19) * 5 + Math.cos(z * 0.28) * 3;
    if (y + drip > 64 && (Math.floor(x / 5) + Math.floor(z / 6)) % 3 === 0) {
      return sancaiGreen(x, y, z);
    }
    if ((Math.floor((z + drip) / 7) + Math.floor(x / 6)) % 3 === 0) {
      return sancaiCream(x, y, z);
    }
    return sancaiAmber(x, y, z);
  };

  // Rectangular unglazed bisque terracotta base slab (x=18..67, z=14..95, y=0..7)
  g.box(18, 0, 14, 67, 5, 95, bisqueClay);
  g.box(20, 5, 16, 65, 7, 93, bisqueClay);

  // Four sturdy two-toed camel legs standing firmly on terracotta slab (y=7..48)
  const legSpecs = [
    [[31, 7, 30], [30, 27, 28], [32, 48, 32]],
    [[54, 7, 30], [55, 27, 28], [53, 48, 32]],
    [[31, 7, 72], [31, 28, 73], [33, 48, 70]],
    [[54, 7, 72], [54, 28, 73], [52, 48, 70]],
  ];
  for (const pts of legSpecs) {
    const [foot] = pts;
    g.ellipsoid(foot[0], 9, foot[2] + 1, 4.8, 2.5, 5.5, sancaiCream);
    strand(g, pts, triGlaze, 3.6);
  }

  // Deep barrel torso & twin Bactrian humps (y=44..84, z=26..76)
  g.ellipsoid(43, 55, 51, 13.5, 12.5, 25, triGlaze);
  // Rear hump (z=36) & front hump (z=63)
  g.ellipsoid(43, 72, 36, 8.0, 12.0, 8.5, sancaiCream);
  g.ellipsoid(43, 73, 63, 8.0, 12.5, 8.5, sancaiAmber);
  // Short tufted tail at rear (z=22..27)
  strand(g, [[43, 58, 27], [43, 44, 22]], sancaiAmber, 1.8);

  // Ornate Persian fringed saddle-carpet & bulging silk road saddlebags slung between the twin humps!
  for (let z = 41; z <= 58; z += 1) {
    for (let x = 25; x <= 61; x += 1) {
      const dx = Math.abs(x - 43);
      const dropY = dx <= 13 ? 67 - Math.round(dx * 0.25) : 64 - (dx - 13) * 3;
      if (dropY >= 40) {
        const border = z <= 43 || z >= 56 || dropY <= 43;
        const col = border ? sancaiGreen : (Math.floor(x / 3) + Math.floor(z / 3)) % 2 === 0 ? rugCrimson : rugCobalt;
        g.box(x, Math.max(40, dropY - 3), z, x, dropY, z, col);
      }
    }
  }
  // Left flank: strapped Silk-Road pearwood bent-neck Pipa lute (x=21..26, y=48..70, z=43..57)
  g.ellipsoid(23, 55, 49, 3.0, 7.5, 5.5, pearwood);
  strand(g, [[23, 62, 49], [22, 73, 52], [20, 75, 55]], pearwood, 1.4);
  // Right flank: strapped gilded Sassanian pilgrim ewer flask (x=61..66, y=47..68, z=49)
  turnBody(g, 63, 49, [[47, 4.0], [54, 5.5], [61, 2.5], [67, 3.2]], brass);

  // Sweeping S-curved woolly camel neck & tilted-back braying head (z=72..94, y=48..108)
  strand(
    g,
    [
      [43, 52, 72],
      [43, 45, 83],
      [43, 62, 90],
      [43, 86, 87],
      [43, 98, 84],
    ],
    triGlaze,
    5.4
  );
  // Tilted-back open-mouthed braying camel head, ears & nostrils
  g.ellipsoid(43, 102, 86, 5.5, 6.0, 7.5, sancaiCream);
  strand(g, [[43, 105, 91], [43, 111, 96]], sancaiCream, 3.2);
  strand(g, [[43, 100, 90], [43, 104, 96]], sancaiAmber, 2.4);
  g.set(38, 105, 88, darkEye);
  g.set(48, 105, 88, darkEye);
  strand(g, [[39, 104, 81], [37, 110, 79]], sancaiAmber, 1.4);
  strand(g, [[47, 104, 81], [49, 110, 79]], sancaiAmber, 1.4);

  return finish(id, g, ctx);
}

// 11. c11_col_parchment_map_scrollcase — 镶铜古海图羊皮卷轴匣
function buildParchmentMapScrollcase(id, ctx) {
  const vs = 0.0056;
  const g = grid(112, 68, 102, vs);
  const leatherBox = coarsePaint('plaster', 0x4f2f1d, 2);
  const walnut = paint('timber', 0x3b2214);
  const velvet = paint('silk', 0x851f27);
  const brass = paint('metal', 0xdba638);
  const steel = paint('metal', 0xc2ccd6);
  const parchment = coarsePaint('plaster', 0xf2e4c4, 2);
  const seaChart = paint('glaze', 0x168096);
  const islandGreen = paint('tile', 0x45804b);
  const inkLine = paint('timber', 0x4a3626);
  const waxRed = paint('glaze', 0xc42329);

  // Carved display mat & base board (x=10..101, z=10..91, y=0..5)
  buildRectPlinth(g, 10, 101, 10, 91, walnut, leatherBox, brass, null);

  // Hinged-open tooled-leather & brass-bound scroll casket at rear (x=18..93, z=16..38, y=5..22)
  g.box(18, 5, 16, 93, 21, 38, leatherBox);
  g.clearBox(22, 10, 20, 89, 22, 35);
  g.box(22, 9, 20, 89, 12, 35, velvet);
  // Brass corner bindings on scroll casket
  for (const bx of [18, 90]) {
    g.box(bx, 5, 15, bx + 3, 21, 39, brass);
  }
  // Open hinged lid propped upward at rear (z=13..20, y=21..46) with carved inner relief
  for (let s = 0; s <= 24; s += 1) {
    const ly = 21 + s;
    const lz = 17 - Math.floor(s * 0.2);
    g.box(18, ly, lz, 93, ly + 1, lz + 3, leatherBox);
    for (const bx of [18, 90]) g.box(bx, ly, lz - 1, bx + 3, ly + 1, lz + 4, brass);
  }
  relief(g, 34, 26, 19, 42, 14, brass);

  // Rolled spare map scroll nestled inside the velvet casket + main sea-chart unrolling forward!
  for (let x = 25; x <= 86; x += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (dy * dy + dz * dz <= 16) {
          g.set(x, 15 + dy, 25 + dz, (x <= 27 || x >= 84 ? brass : parchment)(x, 15 + dy, 25 + dz));
        }
      }
    }
  }

  // Cascading half-unrolled archipelago sea-chart flowing over casket lip onto front board (x=24..88, z=32..84)
  for (let z = 32; z <= 80; z += 1) {
    const sheetY = z < 44 ? Math.round(21 - ((z - 32) / 12) * 15) : 6;
    g.box(24, Math.max(5, sheetY - 1), z, 87, sheetY + 1, z, parchment);
  }
  // Curled front scroll dowel & rolled parchment lip at z=80..86
  for (let x = 21; x <= 90; x += 1) {
    const isKnob = x < 24 || x > 87;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (dy * dy + dz * dz <= (isKnob ? 6 : 10)) {
          g.set(x, 9 + dy, 82 + dz, (isKnob ? walnut : parchment)(x, 9 + dy, 82 + dz));
        }
      }
    }
  }

  // Hand-painted archipelago islands, turquoise shoals, rhumb-line routes & crimson wax seal on chart (y=7..8)
  g.ellipsoid(46, 7, 56, 8.5, 1.2, 5.5, seaChart);
  g.ellipsoid(46, 8, 56, 5.5, 1.2, 3.5, islandGreen);
  g.ellipsoid(64, 7, 64, 7.0, 1.2, 5.0, seaChart);
  g.ellipsoid(64, 8, 64, 4.2, 1.2, 3.0, islandGreen);
  strand(g, [[34, 8, 50], [46, 8, 56], [64, 8, 64], [78, 8, 58]], inkLine, 0);
  strand(g, [[56, 8, 48], [56, 8, 74]], inkLine, 0);
  strand(g, [[36, 8, 66], [76, 8, 66]], inkLine, 0);
  g.ellipsoid(77, 8, 73, 3.8, 1.5, 3.8, waxRed);

  // Engraved solid brass paperweight bar pressing left margin of sea-chart (x=27..34, z=48..74, y=7..12)
  g.box(27, 7, 48, 34, 11, 74, brass);
  g.box(29, 11, 58, 32, 14, 64, brass);

  // Standing hinged brass-and-steel navigator's divider compass planted upright on the sea-chart (y=8..56)!
  turnBody(g, 68, 54, [[49, 3.5], [55, 2.0]], brass);
  strand(g, [[68, 50, 54], [60, 14, 54]], brass, 1.7);
  strand(g, [[68, 50, 54], [76, 14, 54]], brass, 1.7);
  strand(g, [[60, 14, 54], [58, 8, 54]], steel, 1.1);
  strand(g, [[76, 14, 54], [78, 8, 54]], steel, 1.1);

  return finish(id, g, ctx);
}

// 12. c11_col_faceted_prism_kaleido — 多棱水晶黄铜万花筒展架
function buildFacetedPrismKaleido(id, ctx) {
  const vs = 0.0056;
  const g = grid(112, 86, 88, vs);
  const walnut = paint('timber', 0x4a2c18);
  const pearwood = paint('timber', 0x8f5b32);
  const brass = paint('metal', 0xd9a438);
  const chasedGold = paint('metal', 0xf5cf67);
  const copper = paint('metal', 0xb86032);
  const dishPorcelain = paint('glaze', 0xf2f5fa);
  const cyanGem = paint('glaze', 0x45e3f5);
  const violetGem = paint('glaze', 0xa855f7);
  const rubyGem = paint('glaze', 0xef4444);
  const amberGem = paint('glaze', 0xfacc15);
  const emeraldGem = paint('glaze', 0x22c55e);

  buildRectPlinth(g, 10, 101, 12, 76, walnut, pearwood, brass, null);

  // Sweeping curved walnut cradle stand with twin U-supports holding the optical barrel at 16-deg tilt
  strand(g, [[28, 6, 38], [55, 11, 38], [80, 6, 38]], walnut, 3.2);
  for (const [sx, topY] of [[32, 34], [72, 45]]) {
    g.box(sx - 3, 6, 34, sx + 3, topY, 42, walnut);
    for (let dz = -11; dz <= 11; dz += 1) {
      const cy = topY + Math.round((dz * dz) * 0.06);
      g.box(sx - 2, cy - 3, 38 + dz, sx + 2, cy, 38 + dz, brass);
    }
  }

  // Tilted octagonal hand-chased brass kaleidoscope barrel (x=16..80, tilted upward toward +X)
  for (let s = 0; s <= 64; s += 1) {
    const bx = 16 + s;
    const cy = Math.round(39 + s * 0.24);
    const cz = 38;
    const isEyepiece = s < 7;
    const isFiligree = (s >= 20 && s <= 23) || (s >= 44 && s <= 47) || (s >= 61 && s <= 64);
    const rad = isEyepiece ? 6 + Math.floor(s * 0.6) : isFiligree ? 11 : 10;
    const cut = Math.round(rad * 1.42);
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dy) + Math.abs(dz) <= cut) {
          const fn = isFiligree ? chasedGold : (dy + dz + s) % 9 === 0 ? copper : brass;
          g.set(bx, cy + dy, cz + dz, fn(bx, cy + dy, cz + dz));
        }
      }
    }
  }
  // Eyepiece optical lens glint on -X end
  g.ellipsoid(16, 39, 38, 1.5, 3.8, 3.8, cyanGem, 'emissive_glow');

  // Enlarged rotatable faceted polychrome stained-glass prism tail-chamber on +X (x=81..96, cy=56, cz=38)
  for (let s = 0; s <= 15; s += 1) {
    const bx = 81 + s;
    const cy = Math.round(55 + s * 0.24);
    const cz = 38;
    const rad = s <= 2 || s >= 14 ? 14 : 13;
    const cut = Math.round(rad * 1.42);
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dy) + Math.abs(dz) <= cut) {
          if (s <= 2 || s >= 14 && Math.hypot(dy, dz) > 10) {
            g.set(bx, cy + dy, cz + dz, chasedGold(bx, cy + dy, cz + dz));
          } else {
            // 6 radial stained-glass prism facets!
            const sector = Math.floor(((Math.atan2(dy, dz) + Math.PI) / (Math.PI * 2)) * 6) % 6;
            const gems = [cyanGem, violetGem, rubyGem, amberGem, emeraldGem, cyanGem];
            const fn = gems[sector];
            g.set(bx, cy + dy, cz + dz, fn(bx, cy + dy, cz + dz), 'emissive_glow');
          }
        }
      }
    }
  }

  // Shallow white-porcelain dish on front-right base filled with loose glittering faceted crystal beads (cx=66, cz=60)
  turnBody(g, 66, 60, [[6, 9], [9, 12], [11, 13]], dishPorcelain);
  g.clearBox(59, 9, 53, 73, 12, 67);
  for (const [gx, gz, gFn] of [
    [63, 58, rubyGem],
    [68, 57, cyanGem],
    [66, 62, amberGem],
    [62, 63, violetGem],
    [70, 62, emeraldGem],
  ]) {
    g.box(gx - 1, 9, gz - 1, gx + 1, 12, gz + 1, gFn, 'emissive_glow');
  }

  return finish(id, g, ctx);
}

// ============================================================================
// Group B: 6 Tabletop Boardgames, Tea Ceremony & Hand-Crank Coffee Sets
// ============================================================================

// 13. c11_col_marble_dualtone_chess — 黑白云石皇家对弈国际象棋盘
function buildMarbleDualtoneChess(id, ctx) {
  const vs = 0.0058;
  const g = grid(114, 56, 104, vs);
  const walnut = paint('timber', 0x4c2d19);
  const walnutTrim = paint('timber', 0x784a2a);
  const brass = paint('metal', 0xdba638);
  const velvet = paint('silk', 0x7d1e28);
  const whiteMarble = paint('ashlar', 0xf0ede6);
  const blackMarble = paint('ashlar', 0x242832);
  const goldPiece = paint('metal', 0xf2c64d);
  const silverPiece = paint('metal', 0xc8d4e0);

  // Thick molded walnut & brass cabinet chessboard base (x=8..86, z=12..90, y=0..13)
  buildRectPlinth(g, 8, 86, 12, 90, walnut, walnutTrim, brass, null);
  g.box(10, 6, 14, 84, 12, 88, walnut);
  g.box(9, 11, 13, 85, 13, 89, walnutTrim);
  // Drawer brass pull knob on front of chess cabinet
  g.box(45, 8, 89, 49, 10, 91, brass);

  // Crisp 8x8 dual-tone polished white alabaster & obsidian marble board (x=15..78, z=19..82, 8x8 cells per square!)
  for (let z = 19; z <= 82; z += 1) {
    const rz = Math.floor((z - 19) / 8);
    for (let x = 15; x <= 78; x += 1) {
      const rx = Math.floor((x - 15) / 8);
      const fn = (rx + rz) % 2 === 0 ? whiteMarble : blackMarble;
      g.box(x, 12, x === 15 ? z : z, x, 14, z, fn);
    }
  }

  // Helper to sculpt distinctive 3D royal chess pieces (rook, knight, bishop, queen, king, pawn)
  function sculptChessPiece(cx, cz, kind, bodyFn, crownFn, dirZ) {
    if (kind === 'pawn') {
      turnBody(g, cx, cz, [[14, 2.8], [17, 1.8], [22, 1.4], [25, 2.2]], bodyFn);
    } else if (kind === 'rook') {
      turnBody(g, cx, cz, [[14, 3.2], [18, 2.6], [26, 2.5], [28, 3.3], [31, 3.3]], bodyFn);
      g.clearBox(cx, 30, cz - 4, cx, 32, cz + 4);
      g.clearBox(cx - 4, 30, cz, cx + 4, 32, cz);
    } else if (kind === 'knight') {
      turnBody(g, cx, cz, [[14, 3.2], [18, 2.5]], bodyFn);
      strand(
        g,
        [
          [cx, 18, cz],
          [cx, 27, cz - dirZ * 1.5],
          [cx, 32, cz + dirZ * 1.5],
          [cx, 29, cz + dirZ * 3.5],
        ],
        bodyFn,
        2.0
      );
    } else if (kind === 'bishop') {
      turnBody(g, cx, cz, [[14, 3.2], [19, 2.2], [29, 2.6], [34, 1.2]], bodyFn);
      g.set(cx, 35, cz, crownFn);
    } else if (kind === 'queen') {
      turnBody(g, cx, cz, [[14, 3.5], [20, 2.3], [32, 2.2], [37, 3.4]], bodyFn);
      turnBody(g, cx, cz, [[37, 3.5], [39, 1.8]], crownFn);
    } else if (kind === 'king') {
      turnBody(g, cx, cz, [[14, 3.6], [20, 2.4], [34, 2.4], [39, 3.5]], bodyFn);
      g.box(cx, 39, cz, cx, 45, cz, crownFn);
      g.box(cx - 2, 42, cz, cx + 2, 43, cz, crownFn);
    }
  }

  const backRank = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let col = 0; col < 8; col += 1) {
    const sqX = 19 + col * 8;
    // White alabaster royal army on North side (z=23 & pawns on z=31 / mid-game openings on z=47)
    sculptChessPiece(sqX, 23, backRank[col], whiteMarble, goldPiece, 1);
    const wPawnZ = col === 3 || col === 4 ? 47 : 31;
    sculptChessPiece(sqX, wPawnZ, 'pawn', whiteMarble, goldPiece, 1);

    // Dark obsidian royal army on South side (z=79 & pawns on z=71 / mid-game openings on z=55)
    sculptChessPiece(sqX, 79, backRank[col], blackMarble, silverPiece, -1);
    if (col !== 2) {
      const bPawnZ = col === 4 ? 55 : 71;
      sculptChessPiece(sqX, bPawnZ, 'pawn', blackMarble, silverPiece, -1);
    }
  }

  // Velvet-lined side captured-piece tray casket joined cleanly to right cabinet apron (x=86..106, z=28..76)
  g.box(85, 0, 28, 106, 10, 76, walnut);
  g.clearBox(88, 5, 31, 103, 11, 73);
  g.box(88, 4, 31, 103, 6, 73, velvet);
  // Captured black pawn & white knight resting inside the velvet side box
  turnBody(g, 95, 42, [[6, 2.6], [14, 1.8], [17, 2.2]], blackMarble);
  strand(g, [[95, 7, 58], [97, 13, 64]], whiteMarble, 2.2);

  return finish(id, g, ctx);
}

// 14. c11_col_tavern_wood_siege_game — 酒馆橡木攻城战术棋盘
function buildTavernWoodSiegeGame(id, ctx) {
  const vs = 0.0058;
  const g = grid(110, 64, 106, vs);
  const heavyOak = paint('timber', 0x6e4728);
  const lightOak = paint('timber', 0x9c6e44);
  const darkIron = paint('metal', 0x3b424c);
  const copperPiece = paint('metal', 0xc76232);
  const steelPiece = paint('metal', 0x8f9ba8);
  const citadelStone = paint('ashlar', 0x6e737d);
  const moatWater = paint('glaze', 0x1a7896);
  const bonePeg = paint('endgrain', 0xefe5ce);
  const bannerGold = paint('silk', 0xf0be3c);

  // Heavy iron-cornered tavern oak cross-fortress board (x=8..101, z=8..97, y=0..13)
  buildRectPlinth(g, 8, 101, 8, 97, heavyOak, lightOak, darkIron, null);
  g.box(10, 6, 10, 99, 13, 95, heavyOak);
  g.box(14, 13, 14, 95, 14, 91, lightOak);

  // Recessed square moat channel around central citadel island (x=31..78, z=30..75, carved down to y=10)
  g.clearBox(31, 10, 30, 78, 15, 75);
  g.box(31, 9, 30, 78, 11, 75, moatWater);
  // Four cardinal oak drawbridges spanning the moat (+X, -X, +Z, -Z)
  g.box(51, 11, 29, 58, 15, 76, heavyOak);
  g.box(30, 11, 49, 79, 15, 56, heavyOak);

  // Raised central royal citadel terrace & 4-turreted miniature stone fortress keep (cx=54.5, cz=52.5, y=11..56)
  g.box(38, 11, 37, 71, 21, 68, citadelStone);
  g.box(44, 21, 43, 65, 42, 62, citadelStone);
  // Four corner crenellated bastions & central royal keep tower + golden flag
  for (const [tx, tz] of [[41, 40], [62, 40], [41, 59], [62, 59]]) {
    g.box(tx, 21, tz, tx + 6, 46, tz + 6, citadelStone);
    g.set(tx, 47, tz, citadelStone);
    g.set(tx + 6, 47, tz, citadelStone);
    g.set(tx, 47, tz + 6, citadelStone);
    g.set(tx + 6, 47, tz + 6, citadelStone);
  }
  // Carved dark gatehouse arches on citadel faces
  g.clearBox(52, 21, 60, 57, 30, 63);
  g.box(54, 42, 52, 55, 58, 53, copperPiece);
  g.box(55, 51, 52, 64, 57, 53, bannerGold);

  // Copper attacker war-engines & infantry tokens on outer approaches vs iron defender tokens on citadel terrace
  for (const [ax, az] of [[21, 51], [23, 39], [86, 52], [54, 83], [43, 84]]) {
    turnBody(g, ax, az, [[14, 3.2], [19, 2.2], [24, 2.8]], copperPiece);
  }
  // Miniature copper wheeled siege catapult on West approach (x=19..27, z=63)
  g.box(19, 14, 60, 27, 18, 66, heavyOak);
  strand(g, [[21, 18, 63], [29, 27, 63]], copperPiece, 1.3);

  // Iron & steel defender tokens guarding the drawbridges & citadel terrace
  for (const [dx, dz, baseY] of [
    [54, 68, 15],
    [35, 52, 15],
    [74, 52, 15],
    [41, 64, 21],
    [68, 41, 21],
  ]) {
    turnBody(g, dx, dz, [[baseY, 3.0], [baseY + 5, 2.0], [baseY + 10, 2.6]], steelPiece);
  }

  // Row of carved bone tally scoring pegs plugged along front oak border rail (z=93)
  for (let px = 22; px <= 46; px += 5) {
    g.box(px, 13, 92, px + 2, 21, 94, bonePeg);
  }
  for (let px = 64; px <= 84; px += 5) {
    g.box(px, 13, 92, px + 2, 19, 94, bonePeg);
  }

  return finish(id, g, ctx);
}

// 15. c11_col_gilt_parchment_oracle — 烫金星月占卜羊皮牌阵席
function buildGiltParchmentOracle(id, ctx) {
  const vs = 0.0056;
  const g = grid(112, 58, 96, vs);
  const deepVelvet = paint('silk', 0x451b6b);
  const goldFringe = paint('silk', 0xe6b53b);
  const casketWood = paint('timber', 0x2d1936);
  const gilt = paint('metal', 0xf0c248);
  const brass = paint('metal', 0xc99634);
  const parchment = coarsePaint('plaster', 0xf4e7c8, 2);
  const indigoBack = paint('silk', 0x1d3578);
  const sunEmblem = paint('glaze', 0xffcf38);
  const moonEmblem = paint('glaze', 0x67e8f9);
  const starEmblem = paint('glaze', 0xf43f5e);
  const amethyst = paint('glaze', 0xa855f7);

  // Fringed deep-violet velvet divination table cloth with corner gold tassels (x=10..101, z=12..84, y=0..6)
  g.box(12, 0, 14, 99, 5, 82, deepVelvet);
  g.box(10, 0, 12, 14, 3, 16, goldFringe);
  g.box(97, 0, 12, 101, 3, 16, goldFringe);
  g.box(10, 0, 80, 14, 3, 84, goldFringe);
  g.box(97, 0, 80, 101, 3, 84, goldFringe);
  for (let x = 16; x <= 95; x += 4) {
    g.box(x, 1, 82, x + 2, 3, 85, goldFringe);
    g.box(x, 1, 11, x + 2, 3, 14, goldFringe);
  }

  // Gilt-painted wooden oracle deck casket on rear-left (x=16..42, z=20..48, y=5..24)
  g.box(16, 5, 20, 42, 20, 48, casketWood);
  g.box(15, 18, 19, 43, 21, 49, gilt);
  relief(g, 20, 8, 48, 18, 9, gilt);
  // Stacked indigo-backed deck protruding slightly from open top slot
  g.box(19, 21, 23, 39, 25, 45, gilt);
  g.box(20, 25, 24, 38, 26, 44, indigoBack);

  // Three fanned gilt-edged embossed parchment oracle cards (Sun, Crescent Moon, Eight-Star) across center-front!
  function sculptOracleCard(cx, cz, yawSlope, emblemKind) {
    for (let v = -14; v <= 14; v += 1) {
      for (let u = -9; u <= 9; u += 1) {
        const px = Math.round(cx + u - v * yawSlope * 0.35);
        const pz = Math.round(cz + v + u * yawSlope * 0.35);
        // Gentle display tilt rising toward rear of card so motifs read from 3/4 view!
        const py = 5 + Math.max(0, Math.round((14 - v) * 0.22));
        const border = Math.abs(u) >= 8 || Math.abs(v) >= 13;
        g.box(px, 5, pz, px, py + 1, pz, border ? gilt : parchment);

        // 3D gilt & glowing celestial relief emblems on card face
        const d = Math.hypot(u, v);
        if (emblemKind === 'sun' && (d <= 4.2 || (d <= 7.0 && (Math.abs(u) <= 1 || Math.abs(v) <= 1)))) {
          g.box(px, py + 1, pz, px, py + 3, pz, sunEmblem, 'emissive_glow');
        } else if (
          emblemKind === 'moon' &&
          d <= 6.2 &&
          Math.hypot(u - 2.4, v - 1.0) >= 4.6
        ) {
          g.box(px, py + 1, pz, px, py + 3, pz, moonEmblem, 'emissive_glow');
        } else if (
          emblemKind === 'star' &&
          ((Math.abs(u) <= 1.4 && Math.abs(v) <= 6.5) ||
            (Math.abs(v) <= 1.4 && Math.abs(u) <= 6.5) ||
            (Math.abs(Math.abs(u) - Math.abs(v)) <= 1.2 && d <= 5.5))
        ) {
          g.box(px, py + 1, pz, px, py + 3, pz, starEmblem, 'emissive_glow');
        }
      }
    }
  }
  sculptOracleCard(38, 63, -0.45, 'moon');
  sculptOracleCard(58, 56, 0.0, 'sun');
  sculptOracleCard(78, 63, 0.45, 'star');

  // Brass diviner's pendulum arch stand on rear-right suspending a faceted amethyst crystal pendulum (cx=84, cz=30, y=5..52)
  turnBody(g, 84, 30, [[5, 10], [8, 8], [11, 4]], brass);
  strand(g, [[84, 10, 30], [90, 32, 30], [86, 51, 33], [77, 50, 37]], brass, 1.5);
  strand(g, [[77, 50, 37], [77, 35, 37]], gilt, 0.8);
  // Faceted glowing amethyst crystal plummet bob
  for (let s = -8; s <= 6; s += 1) {
    const rad = Math.max(1, Math.round(4.5 * (1 - Math.abs(s) / 8.5)));
    buildOctPlinth(g, 77, 37, 29 + s, 29 + s, rad, amethyst, 'emissive_glow');
  }

  return finish(id, g, ctx);
}

// 16. c11_col_bonecarved_backgammon — 骨雕镶嵌折叠双陆棋匣
function buildBonecarvedBackgammon(id, ctx) {
  const vs = 0.0056;
  const g = grid(116, 52, 96, vs);
  const mahogany = paint('timber', 0x59261c);
  const darkWalnut = paint('timber', 0x331b14);
  const boxwood = paint('timber', 0xc99346);
  const carvedBone = paint('endgrain', 0xf2ead7);
  const ebonyChecker = paint('glaze', 0x20222a);
  const leatherCup = coarsePaint('plaster', 0x4d2b18, 2);
  const brass = paint('metal', 0xdba638);
  const pipRed = paint('glaze', 0xd6282e);

  // Unfolded twin-leaf mahogany backgammon box lying flat (x=8..107, z=10..85, walls y=0..15, court floor y=0..8)
  g.box(8, 0, 10, 107, 8, 85, mahogany);
  // Outer raised mahogany box walls & central brass-hinged bar divider (x=55..60)
  g.box(8, 8, 10, 107, 15, 14, mahogany);
  g.box(8, 8, 81, 107, 15, 85, mahogany);
  g.box(8, 8, 10, 12, 15, 85, mahogany);
  g.box(103, 8, 10, 107, 15, 85, mahogany);
  g.box(55, 8, 10, 60, 16, 85, mahogany);
  // Brass barrel hinges on central spine & front/side clasps
  g.box(55, 14, 18, 60, 17, 25, brass);
  g.box(55, 14, 70, 60, 17, 77, brass);
  g.box(8, 9, 44, 9, 14, 51, brass);
  g.box(106, 9, 44, 107, 14, 51, brass);

  // Recessed walnut playing courts inlaid with 24 sharp triangular bone & boxwood points!
  for (const [xStart] of [[13], [61]]) {
    g.box(xStart, 7, 15, xStart + 41, 8, 80, darkWalnut);
    for (let pt = 0; pt < 6; pt += 1) {
      const px0 = xStart + pt * 7;
      const fnNorth = pt % 2 === 0 ? carvedBone : boxwood;
      const fnSouth = pt % 2 === 0 ? boxwood : carvedBone;
      // North triangles tapering South (z=15..42) & South triangles tapering North (z=80..53)
      for (let len = 0; len < 26; len += 1) {
        const halfW = Math.max(0, Math.floor(3 * (1 - len / 26)));
        const cx = px0 + 3;
        g.box(cx - halfW, 8, 15 + len, cx + halfW, 9, 15 + len, fnNorth);
        g.box(cx - halfW, 8, 80 - len, cx + halfW, 9, 80 - len, fnSouth);
      }
    }
  }

  // Stacked & flat bone-white and ebony-dark round backgammon checkers on points
  const checkerStacks = [
    [16, 20, 4, carvedBone],
    [16, 27, 2, carvedBone],
    [44, 75, 5, ebonyChecker],
    [64, 75, 4, carvedBone],
    [85, 20, 5, ebonyChecker],
    [99, 20, 3, carvedBone],
    [99, 75, 3, ebonyChecker],
  ];
  for (const [cx, cz, count, fn] of checkerStacks) {
    turnBody(g, cx, cz, [[9, 3.2], [9 + count * 3, 3.2]], fn);
  }

  // Upright stitched leather dice-shaker cup with brass rim standing on left court (cx=34, cz=48, y=9..45)
  turnBody(
    g,
    34,
    48,
    [
      [9, 8.2],
      [18, 7.2],
      [28, 7.0],
      [41, 8.8],
      [44, 9.2],
    ],
    leatherCup
  );
  turnBody(g, 34, 48, [[24, 7.4], [26, 7.4]], brass);
  turnBody(g, 34, 48, [[42, 9.4], [44, 9.4]], brass);
  g.clearBox(29, 32, 43, 39, 45, 53);

  // Pair of carved bone dice with crimson & dark pips rolled onto right court
  for (const [dx, dz] of [[73, 44], [83, 50]]) {
    g.box(dx, 9, dz, dx + 6, 15, dz + 6, carvedBone);
    g.set(dx + 3, 15, dz + 3, pipRed);
    g.set(dx + 1, 15, dz + 1, ebonyChecker);
    g.set(dx + 5, 15, dz + 5, ebonyChecker);
    g.set(dx + 3, 12, dz + 6, pipRed);
  }

  return finish(id, g, ctx);
}

// 17. c11_col_porcelain_gaiwan_teaset — 粉彩花鸟三才盖碗功夫茶席
function buildPorcelainGaiwanTeaset(id, ctx) {
  const vs = 0.0056;
  const g = grid(114, 56, 96, vs);
  const wujinStone = paint('ashlar', 0x282c34);
  const bamboo = paint('timber', 0x9c8248);
  const brass = paint('metal', 0xdba638);
  const finePorcelain = coarsePaint('glaze', 0xf5f7fc, 2);
  const fencaiPink = paint('glaze', 0xe85a78);
  const fencaiLeaf = paint('tile', 0x35965e);
  const fairGlass = paint('glaze', 0x9beaf7);
  const teaAmber = paint('glaze', 0xd99b24);
  const teaJade = paint('glaze', 0x52b868);

  // Carved black-gold Wujinshi drainage stone tea tray with bamboo trim & brass corner feet (x=8..105, z=10..85, y=0..11)
  buildRectPlinth(g, 8, 105, 10, 85, wujinStone, bamboo, brass, null);
  g.box(10, 5, 12, 103, 11, 83, wujinStone);
  g.box(14, 10, 16, 99, 11, 79, bamboo);
  g.box(17, 10, 19, 96, 11, 76, wujinStone);
  // Recessed water drainage slots carved across stone tray top (down to y=8, solid stone reservoir y=0..7)
  for (let sz = 25; sz <= 69; sz += 6) {
    g.clearBox(22, 9, sz, 91, 12, sz + 1);
  }

  // Famille-rose gilt-rimmed Sancai Gaiwan on rear-left (cx=34, cz=36, y=11..46)
  // 1) Saucer (Cha Tuo, y=11..16)
  turnBody(g, 34, 36, [[11, 9], [14, 15], [16, 15.5]], fencaiPink);
  turnBody(g, 34, 36, [[15, 15.8], [16, 15.8]], brass);
  // 2) Flared porcelain bowl (y=16..35) with painted rose-blossom & green-leaf medallions
  for (let y = 16; y <= 35; y += 1) {
    const t = (y - 16) / 19;
    const outR = 8 + t * 8.5;
    const inR = y <= 19 ? 0 : outR - 2.2;
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= outR && d >= inR) {
          const bloom = y >= 24 && y <= 30 && (Math.abs(dx) < 4 || Math.abs(dz) < 4);
          const leaf = y >= 22 && y <= 28 && Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2;
          const fn = y === 35 ? brass : bloom ? fencaiPink : leaf ? fencaiLeaf : finePorcelain;
          g.set(34 + dx, y, 36 + dz, fn(34 + dx, y, 36 + dz));
        }
      }
    }
  }
  // 3) Domed Gaiwan lid & gilded knob finial set slightly tilted/nested atop bowl (y=35..46)
  turnBody(g, 34, 36, [[35, 14.5], [39, 10.5], [42, 4.5]], finePorcelain);
  turnBody(g, 34, 36, [[42, 4.8], [46, 3.2]], brass);

  // Clear blown-glass fairness pitcher (Cha Hai) filled with golden-jade tea infusion on rear-right (cx=78, cz=36, y=11..40)
  turnBody(
    g,
    78,
    36,
    [
      [11, 10],
      [16, 12.5],
      [28, 11.5],
      [36, 11.0],
      [39, 12.0],
    ],
    fairGlass
  );
  g.clearBox(71, 16, 29, 85, 40, 43);
  turnBody(g, 78, 36, [[14, 9.5], [27, 9.5]], teaAmber, 'emissive_glow');
  // Pouring spout (-X) & glass C-handle (+X)
  strand(g, [[67, 36, 36], [62, 40, 36]], fairGlass, 1.8);
  strand(g, [[89, 34, 36], [95, 31, 36], [95, 20, 36], [89, 18, 36]], fairGlass, 1.5);

  // Carved bamboo tea scoop (Cha Ze) & bamboo tea tongs resting across center of tray (x=52..62, z=28..52)
  g.box(53, 11, 26, 60, 14, 48, bamboo);
  g.clearBox(55, 13, 29, 58, 15, 45);
  g.box(55, 12, 33, 58, 14, 41, fencaiLeaf);
  strand(g, [[49, 12, 28], [48, 12, 50]], bamboo, 0.9);
  strand(g, [[51, 12, 28], [52, 12, 50]], bamboo, 0.9);

  // Four delicate thin-walled porcelain aroma tasting cups arranged in front arc (z=63)
  for (const cx of [26, 46, 66, 86]) {
    turnBody(g, cx, 63, [[11, 4.5], [16, 6.2], [22, 6.8]], finePorcelain);
    g.clearBox(cx - 4, 16, 59, cx + 4, 23, 67);
    turnBody(g, cx, 63, [[14, 4.6], [19, 4.8]], teaJade);
    turnBody(g, cx, 63, [[22, 6.9], [22, 6.9]], brass);
  }

  return finish(id, g, ctx);
}

// 18. c11_col_walnut_crank_grinder — 胡桃木黄铜曲柄手摇咖啡磨组
function buildWalnutCrankGrinder(id, ctx) {
  const vs = 0.0055;
  const g = grid(98, 116, 92, vs);
  const walnut = paint('timber', 0x4f301b);
  const pearJoint = paint('timber', 0x9c6538);
  const roastBean = coarsePaint('plaster', 0x26150e, 2);
  const brass = paint('metal', 0xdba638);
  const copper = paint('metal', 0xb86032);
  const wroughtIron = paint('metal', 0x3b414a);
  const saucerWhite = paint('glaze', 0xf2f5fa);

  // Molded wooden base tray uniting grinder mill & roasted coffee-bean saucer (x=10..88, z=12..80, y=0..7)
  buildRectPlinth(g, 10, 88, 12, 80, walnut, pearJoint, brass, null);

  // Dovetailed square-bellied walnut coffee grinder body on left-center (x=18..62, z=20..64, y=6..54)
  for (let y = 6; y <= 52; y += 1) {
    for (let z = 20; z <= 64; z += 1) {
      for (let x = 18; x <= 62; x += 1) {
        const corner = (x <= 21 || x >= 59) && (z <= 23 || z >= 61);
        const dovetail = corner && Math.floor(y / 4) % 2 === 0;
        const fn = dovetail ? pearJoint : walnut;
        g.set(x, y, z, fn(x, y, z));
      }
    }
  }
  // Overhanging molded walnut cornice collar at top of mill box (y=50..56)
  g.box(15, 50, 17, 65, 55, 67, pearJoint);
  g.box(17, 55, 19, 63, 56, 65, walnut);
  relief(g, 31, 32, 64, 18, 12, brass);

  // Partially pulled-out front coffee-grounds drawer (x=26..54, z=54..75, y=10..27) with dark grounds & brass knob!
  g.clearBox(26, 10, 52, 54, 27, 65);
  g.box(27, 10, 52, 53, 25, 74, pearJoint);
  g.clearBox(30, 14, 54, 50, 26, 71);
  g.box(30, 14, 54, 50, 22, 71, roastBean);
  g.box(26, 10, 72, 54, 26, 75, walnut);
  turnBody(g, 40, 77, [[17, 2.5], [19, 2.5]], brass);
  g.box(38, 16, 75, 42, 20, 78, brass);

  // Hammered open brass bean-hopper bowl atop mill box (cx=40, cz=42, y=56..78) heaped with roasted beans
  for (let y = 56; y <= 77; y += 1) {
    const t = (y - 56) / 21;
    const outR = 8 + Math.sin(t * Math.PI * 0.55) * 12;
    const inR = y <= 59 ? 0 : outR - 2.2;
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= outR && d >= inR) {
          const fn = y >= 76 ? copper : brass;
          g.set(40 + dx, y, 42 + dz, fn(40 + dx, y, 42 + dz));
        }
      }
    }
  }
  g.ellipsoid(40, 65, 42, 13, 4.5, 13, roastBean);

  // Central vertical steel burr axle, arched cross-bridge, S-curved crank arm & turned walnut grip knob (y=58..111)
  g.box(21, 76, 40, 59, 78, 44, wroughtIron);
  for (let y = 58; y <= 95; y += 1) {
    g.box(39, y, 41, 41, y, 43, wroughtIron);
  }
  turnBody(g, 40, 42, [[94, 4.0], [97, 3.0]], brass);
  // Sweeping S-curved crank handle extending to x=72
  strand(
    g,
    [
      [40, 95, 42],
      [52, 97, 36],
      [63, 94, 47],
      [72, 96, 44],
    ],
    wroughtIron,
    1.8
  );
  // Turned vertical walnut hand-knob at crank tip (cx=72, cz=44, y=96..111)
  turnBody(
    g,
    72,
    44,
    [
      [96, 2.5],
      [101, 5.2],
      [107, 5.5],
      [111, 3.0],
    ],
    pearJoint
  );
  g.box(71, 111, 43, 73, 112, 45, brass);

  // Companion white-porcelain saucer heaped with dark roasted coffee beans & brass scoop on right side of tray (cx=74, cz=56)
  turnBody(g, 74, 56, [[6, 8], [9, 11.5]], saucerWhite);
  g.ellipsoid(74, 11, 56, 7.5, 3.2, 7.5, roastBean);
  strand(g, [[69, 12, 52], [82, 17, 45]], copper, 1.3);

  return finish(id, g, ctx);
}

export const PART1_COLLECTIBLE_SCULPT_SPECS = Object.freeze({
  c11_col_brass_celestial_armillary: Object.freeze({
    vs: 0.0078,
    span: [54, 84, 54],
    build: buildBrassCelestialArmillary,
  }),
  c11_col_dualsand_hourglass_timer: Object.freeze({
    vs: 0.0078,
    span: [52, 74, 34],
    build: buildDualsandHourglassTimer,
  }),
  c11_col_bluewhite_floral_meiping: Object.freeze({
    vs: 0.0056,
    span: [55, 122, 55],
    build: buildBluewhiteFloralMeiping,
  }),
  c11_col_giltframe_seascape_oil: Object.freeze({
    vs: 0.0058,
    span: [82, 106, 57],
    build: buildGiltframeSeascapeOil,
  }),
  c11_col_amber_butterfly_frame: Object.freeze({
    vs: 0.0055,
    span: [78, 95, 43],
    build: buildAmberButterflyFrame,
  }),
  c11_col_miniature_ship_bottle: Object.freeze({
    vs: 0.0078,
    span: [66, 42, 30],
    build: buildMiniatureShipBottle,
  }),
  c11_col_obsidian_winged_lion: Object.freeze({
    vs: 0.0058,
    span: [75, 101, 78],
    build: buildObsidianWingedLion,
  }),
  c11_col_redcoral_jade_pedestal: Object.freeze({
    vs: 0.0056,
    span: [63, 113, 61],
    build: buildRedcoralJadePedestal,
  }),
  c11_col_veinsilver_star_planis: Object.freeze({
    vs: 0.0056,
    span: [71, 88, 51],
    build: buildVeinsilverStarPlanis,
  }),
  c11_col_tricolor_camel_figurine: Object.freeze({
    vs: 0.0058,
    span: [51, 115, 86],
    build: buildTricolorCamelFigurine,
  }),
  c11_col_parchment_map_scrollcase: Object.freeze({
    vs: 0.0056,
    span: [92, 56, 82],
    build: buildParchmentMapScrollcase,
  }),
  c11_col_faceted_prism_kaleido: Object.freeze({
    vs: 0.0056,
    span: [92, 74, 65],
    build: buildFacetedPrismKaleido,
  }),
  c11_col_marble_dualtone_chess: Object.freeze({
    vs: 0.0058,
    span: [99, 46, 80],
    build: buildMarbleDualtoneChess,
  }),
  c11_col_tavern_wood_siege_game: Object.freeze({
    vs: 0.0058,
    span: [94, 59, 90],
    build: buildTavernWoodSiegeGame,
  }),
  c11_col_gilt_parchment_oracle: Object.freeze({
    vs: 0.0056,
    span: [92, 53, 75],
    build: buildGiltParchmentOracle,
  }),
  c11_col_bonecarved_backgammon: Object.freeze({
    vs: 0.0056,
    span: [100, 45, 76],
    build: buildBonecarvedBackgammon,
  }),
  c11_col_porcelain_gaiwan_teaset: Object.freeze({
    vs: 0.0056,
    span: [98, 47, 76],
    build: buildPorcelainGaiwanTeaset,
  }),
  c11_col_walnut_crank_grinder: Object.freeze({
    vs: 0.0055,
    span: [79, 113, 69],
    build: buildWalnutCrankGrinder,
  }),
});

export function upgradeCollectiblePart1Entry(entry, rawSpec, makeSocketsFn) {
  const sculpt = PART1_COLLECTIBLE_SCULPT_SPECS[entry.id];
  if (!sculpt) return entry;

  const [w, h, d] = sculpt.span.map((n) => +(n * sculpt.vs).toFixed(5));
  const nextBounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: h, z: d / 2 }),
  });
  const nextSockets =
    typeof makeSocketsFn === 'function' && rawSpec
      ? makeSocketsFn(rawSpec, nextBounds)
      : entry.interactionSockets;

  return upgrade(entry, sculpt.build, sculpt.vs, sculpt.span, {
    interactionSockets: nextSockets,
  });
}

export { MASTER };
