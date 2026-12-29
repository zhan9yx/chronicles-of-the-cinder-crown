/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_berry_cream_tart.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Chilled patisserie berry cream tart: lace-rimmed cream porcelain dessert plate with
 * flat grounded foot ring, fluted golden-baked shortcrust pastry shell, thick velvety
 * whipped vanilla cream with piped swirl rosettes, concentric rings of glossy ruby
 * strawberries, deep-indigo blueberries, crimson raspberries, blackberry clusters,
 * powdered sugar dusting, and a bright fresh mint leaf crown in the center.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_berry_cream_tart';

export const spec = Object.freeze({
  id: entryId,
  name: '浆果奶油挞',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 4, style: 'pastry_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.11, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.11, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 48;
const GRID_H = 20;
const GRID_D = 48;
const CX = 24;
const CZ = 24;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Stamps the lace-rimmed cream porcelain dessert plate with a strictly flat
 * grounded foot ring at gy = 0 and delicate scalloped lace edging.
 */
function buildPorcelainPlate(g, pal, isLod1) {
  // Strictly flat grounded foot ring at gy = 0 (bufMinY = 0)
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 10.6 && r <= 14.4) {
        g.set(CX + dx, 0, CZ + dz, pal.porcelainWarm(CX + dx, 0, CZ + dz), 'glaze');
      }
    }
  }

  // Smooth lathed lower belly and flat central plate well (gy = 1..2)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 16.8],
      [2, 19.6],
    ],
    pal.porcelain,
    'glaze'
  );

  // Subtle champagne-gold inner fillet ring on plate floor at gy = 2
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 16.9 && r <= 17.8) {
        g.set(CX + dx, 2, CZ + dz, pal.laceGold(CX + dx, 2, CZ + dz), 'brass');
      }
    }
  }

  // Rising scalloped lace rim at gy = 3..4
  const scallopCount = 16;
  for (let dz = -23; dz <= 23; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 17.2) continue;
      const theta = Math.atan2(dz, dx);
      const lobe = Math.cos(scallopCount * theta);
      const rOuter3 = 21.4 + 1.15 * lobe;
      const rOuter4 = 21.6 + 1.15 * lobe;

      if (r <= rOuter3) {
        // Pierced lace eyelet indentation in LOD0 along the middle of the flared rim
        const eyeletPhase = Math.sin(scallopCount * theta);
        const isEyelet = !isLod1 && r >= 19.3 && r <= 20.1 && Math.abs(eyeletPhase) < 0.28;
        if (!isEyelet) {
          const isRimBead = r >= rOuter3 - 0.85;
          if (isRimBead) {
            g.set(CX + dx, 3, CZ + dz, pal.porcelainRim(CX + dx, 3, CZ + dz), 'glaze');
          } else {
            g.set(CX + dx, 3, CZ + dz, pal.porcelain(CX + dx, 3, CZ + dz), 'glaze');
          }
        }
      }

      // Raised scalloped lace lip at gy = 4
      if (r >= 19.8 && r <= rOuter4) {
        const isOuterGilt = r >= rOuter4 - 0.95;
        if (isOuterGilt) {
          g.set(CX + dx, 4, CZ + dz, pal.laceGold(CX + dx, 4, CZ + dz), 'brass');
        } else if (!isLod1 && lobe > 0.35 && r >= 20.2 && r <= 20.9) {
          g.set(CX + dx, 4, CZ + dz, pal.porcelainRim(CX + dx, 4, CZ + dz), 'glaze');
        }
      }
    }
  }
}

/**
 * Sculpts the fluted golden-baked shortcrust pastry shell resting on the plate.
 */
function buildPastryShell(g, pal) {
  const fluteCount = 18;

  // Solid baked pastry base resting directly on the porcelain plate floor (gy = 3..4)
  lathe(
    g,
    CX,
    CZ,
    [
      [3, 14.3],
      [4, 14.7],
    ],
    pal.crustMid
  );

  // Fluted rising shortcrust tart walls (gy = 4..9)
  for (let y = 4; y <= 9; y += 1) {
    const t = (y - 4) / 5;
    const baseOuter = 14.5 + t * 1.45;
    const baseInner = 12.4 + t * 1.25;
    const amp = 0.72 + t * 0.25;

    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const fluteWave = Math.cos(fluteCount * theta);
        const rOut = baseOuter + amp * fluteWave;
        const rIn = baseInner + amp * 0.45 * fluteWave;

        if (r <= rOut && r >= rIn) {
          const x = CX + dx;
          const z = CZ + dz;
          let col = pal.crustMid(x, y, z);
          if (y === 9 || (fluteWave > 0.45 && r >= rOut - 0.9)) {
            col = pal.crustToasted(x, y, z);
          } else if (r <= rIn + 0.85) {
            col = pal.crustCrumb(x, y, z);
          }
          g.set(x, y, z, col);
        }
      }
    }
  }
}

/**
 * Fills the pastry shell with thick velvety whipped vanilla cream and stamps
 * perimeter piped swirl rosettes plus a central cream cushion.
 */
function buildWhippedCream(g, pal, isLod1) {
  // Thick velvety cream interior filling (gy = 5..10)
  for (let y = 5; y <= 10; y += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        const maxR = y <= 8 ? 13.4 : y === 9 ? 13.0 : 10.6;
        if (r > maxR) continue;
        // Subtle dome undulation on top surface
        const x = CX + dx;
        const z = CZ + dz;
        let col = y >= 9 ? pal.creamBright(x, y, z) : pal.creamBase(x, y, z);
        if (y === 9 && r > 11.4) {
          col = pal.creamShadow(x, y, z);
        }
        g.set(x, y, z, col);
      }
    }
  }

  // Central raised vanilla cream pillow supporting the mint garnish (gy = 10..11)
  g.ellipsoid(CX, 10.6, CZ, 4.4, 1.35, 4.4, pal.creamBright);

  // 12 piped swirl rosettes ringing the inside edge of the fluted crust
  const rosetteCount = 12;
  const ringR = 11.9;
  for (let i = 0; i < rosetteCount; i += 1) {
    const angle = (i / rosetteCount) * Math.PI * 2 + 0.13;
    const rx = CX + Math.cos(angle) * ringR;
    const rz = CZ + Math.sin(angle) * ringR;

    // Base swirl puff
    g.ellipsoid(rx, 9.6, rz, 1.95, 1.15, 1.95, pal.creamBase);
    // Mid fluted swirl ring
    for (let k = 0; k < 6; k += 1) {
      const sa = angle + (k / 6) * Math.PI * 2;
      const px = rx + Math.cos(sa) * 0.95;
      const pz = rz + Math.sin(sa) * 0.95;
      g.set(px, 10.6, pz, k % 2 === 0 ? pal.creamBright(px, 11, pz) : pal.creamShadow(px, 11, pz));
    }
    // Star-tip piped peak
    g.set(rx, 11, rz, pal.creamPeak(rx, 11, rz));
    if (!isLod1) {
      g.set(rx, 11.6, rz, pal.creamPeak(rx, 12, rz));
    }
  }

  // Subtle Madagascar vanilla bean flecks on visible cream top (LOD0 only)
  if (!isLod1) {
    for (let dz = -11; dz <= 11; dz += 2) {
      for (let dx = -11; dx <= 11; dx += 2) {
        const r = Math.hypot(dx, dz);
        if (r < 4.5 || r > 10.8) continue;
        if (hash2D(CX + dx, CZ + dz, 41) > 0.88) {
          g.set(CX + dx, 10, CZ + dz, pal.vanillaSpeck(CX + dx, 10, CZ + dz));
        }
      }
    }
  }
}

/**
 * Sculpts a glossy ruby strawberry oriented radially outward with optional
 * golden seeds (LOD0 only) and a fresh green calyx cap.
 */
function stampStrawberry(g, cx, cy, cz, angle, scale, pal, isLod1, withCalyx) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const len = 3.2 * scale;
  const rad = 2.0 * scale;

  for (let dy = -2; dy <= 3; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        // Local coordinates: u along berry axis (heel -> tip), v across, w vertical
        const u = dx * ca + dz * sa;
        const v = -dx * sa + dz * ca;
        const w = dy;
        const uNorm = u / len; // -1 at heel, +1 at pointed tip
        if (uNorm < -0.95 || uNorm > 1.05) continue;

        // Tapered conical-heart cross-section
        const taper = Math.max(0.18, 1 - 0.52 * (uNorm + 0.85) * 0.52);
        const rLocal = rad * taper;
        const dist2 = (v * v) / (rLocal * rLocal) + (w * w) / ((rLocal * 0.88) * (rLocal * 0.88)) + (uNorm * uNorm) * 0.48;
        if (dist2 > 1.0) continue;

        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gy < 9) continue;

        let col = pal.strawberryRuby(gx, gy, gz);
        if (w >= rLocal * 0.42 && uNorm > -0.2 && uNorm < 0.55) {
          col = pal.strawberryGloss(gx, gy, gz);
        } else if (w < -0.4 || uNorm < -0.55) {
          col = pal.strawberryDeep(gx, gy, gz);
        }

        // Tiny golden-yellow strawberry seeds in LOD0 only
        if (!isLod1 && w >= 0 && dist2 > 0.62 && hash2D(gx * 3 + gy, gz * 5, 73) > 0.83) {
          col = pal.berrySeed(gx, gy, gz);
        }

        g.set(gx, gy, gz, col, 'glaze');
      }
    }
  }

  // Fresh green calyx crown at the heel of the strawberry
  if (withCalyx) {
    const hx = cx - ca * (len * 0.72);
    const hz = cz - sa * (len * 0.72);
    g.ellipsoid(hx, cy + 0.6, hz, 1.05, 0.75, 1.05, pal.mintDark, 'foliage');
    if (!isLod1) {
      g.set(hx - sa * 1.1, cy + 1.0, hz + ca * 1.1, pal.mintMid(hx, cy + 1, hz), 'foliage');
      g.set(hx + sa * 1.1, cy + 1.0, hz - ca * 1.1, pal.mintMid(hx, cy + 1, hz), 'foliage');
    }
  }
}

/**
 * Stamps a plump glossy deep-indigo blueberry with pale dusty bloom highlight
 * and subtle top crown dimple.
 */
function stampBlueberry(g, cx, cy, cz, r, pal, isLod1) {
  const ir = Math.ceil(r) + 1;
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d2 = (dx * dx + dz * dz) / (r * r) + (dy * dy) / ((r * 0.85) * (r * 0.85));
        if (d2 > 1.0) continue;
        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gy < 9) continue;

        let col = pal.blueberryIndigo(gx, gy, gz);
        if (dy > 0 && dx + dz >= 0) {
          col = pal.blueberryBloom(gx, gy, gz);
        } else if (dy < 0) {
          col = pal.blueberryDeep(gx, gy, gz);
        }
        g.set(gx, gy, gz, col, 'glaze');
      }
    }
  }

  // Dark calyx dimple at crown in LOD0
  if (!isLod1) {
    g.set(cx, cy + Math.round(r * 0.8), cz, pal.blueberryDeep(cx, cy + 1, cz), 'glaze');
  }
}

/**
 * Stamps a bumpy crimson raspberry dome with velvet drupelets and hollow apex.
 */
function stampRaspberry(g, cx, cy, cz, pal, isLod1) {
  // Base berry body
  g.ellipsoid(cx, cy + 0.6, cz, 1.85, 1.55, 1.85, pal.raspberryCrimson);
  g.ellipsoid(cx, cy + 1.4, cz, 1.4, 1.15, 1.4, pal.raspberryBright);

  // Outer drupelet bumps
  const drupeCount = isLod1 ? 4 : 6;
  for (let i = 0; i < drupeCount; i += 1) {
    const a = (i / drupeCount) * Math.PI * 2;
    const dx = Math.cos(a) * 1.45;
    const dz = Math.sin(a) * 1.45;
    const col = i % 2 === 0 ? pal.raspberryBright : pal.raspberryCrimson;
    g.set(cx + dx, cy + 1.0, cz + dz, col(cx + dx, cy + 1, cz + dz));
    if (!isLod1) {
      g.set(cx + dx * 0.72, cy + 2.0, cz + dz * 0.72, pal.raspberryBright(cx, cy + 2, cz));
    }
  }
  // Deep crimson hollow apex
  g.set(cx, cy + 2.3, cz, pal.raspberryDeep(cx, cy + 2, cz));
}

/**
 * Stamps a glossy blackberry drupelet cluster (dark plum-obsidian, never black 0).
 */
function stampBlackberry(g, cx, cy, cz, pal, isLod1) {
  g.ellipsoid(cx, cy + 0.7, cz, 1.85, 1.65, 1.85, pal.blackberryDark, 'glaze');
  const offsets = isLod1
    ? [
        [1.1, 1.1, 0],
        [-1.1, 1.1, 0],
        [0, 1.1, 1.1],
        [0, 1.1, -1.1],
        [0, 2.2, 0],
      ]
    : [
        [1.2, 0.9, 0.5],
        [-1.2, 0.9, 0.5],
        [0.5, 0.9, -1.2],
        [-0.5, 0.9, 1.2],
        [0.8, 1.9, -0.4],
        [-0.8, 1.9, 0.4],
        [0.0, 2.3, 0.0],
      ];

  for (let i = 0; i < offsets.length; i += 1) {
    const [ox, oy, oz] = offsets[i];
    const col = i >= offsets.length - 3 ? pal.blackberryPlum : pal.blackberryMid;
    g.set(cx + ox, cy + oy, cz + oz, col(cx + ox, cy + oy, cz + oz), 'glaze');
  }
}

/**
 * Arranges concentric rings of glossy ruby strawberries, deep-indigo blueberries,
 * crimson raspberries, and blackberry clusters over the whipped vanilla cream.
 */
function buildBerryRings(g, pal, isLod1) {
  // 1. Outer Ring (r = 8.4): 10 glossy ruby strawberries angled radially outward
  const outerStrawberries = 10;
  for (let i = 0; i < outerStrawberries; i += 1) {
    const a = (i / outerStrawberries) * Math.PI * 2;
    const sx = CX + Math.cos(a) * 8.4;
    const sz = CZ + Math.sin(a) * 8.4;
    stampStrawberry(g, sx, 10.8, sz, a, 1.0, pal, isLod1, i % 2 === 0);
  }

  // Tuck plump blueberries into the 10 gaps between outer strawberries
  for (let i = 0; i < outerStrawberries; i += 1) {
    const a = ((i + 0.5) / outerStrawberries) * Math.PI * 2;
    const bx = CX + Math.cos(a) * 9.0;
    const bz = CZ + Math.sin(a) * 9.0;
    stampBlueberry(g, bx, 10.6, bz, 1.45, pal, isLod1);
  }

  // 2. Middle Ring (r = 5.4): alternating crimson raspberries, blackberry clusters, and blueberries
  const midSlots = 9;
  for (let i = 0; i < midSlots; i += 1) {
    const a = (i / midSlots) * Math.PI * 2 + 0.18;
    const mx = CX + Math.cos(a) * 5.4;
    const mz = CZ + Math.sin(a) * 5.4;
    const kind = i % 3;
    if (kind === 0) {
      stampRaspberry(g, mx, 10.8, mz, pal, isLod1);
    } else if (kind === 1) {
      stampBlackberry(g, mx, 10.8, mz, pal, isLod1);
    } else {
      stampBlueberry(g, mx, 11.4, mz, 1.65, pal, isLod1);
      // Companion side blueberry for lush cluster look
      const a2 = a + 0.24;
      stampBlueberry(g, CX + Math.cos(a2) * 4.9, 11.0, CZ + Math.sin(a2) * 4.9, 1.35, pal, isLod1);
    }
  }

  // 3. Inner Crown (r = 2.6): 3 ruby berry halves + 3 alternating dark berries around the mint center
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.35;
    stampStrawberry(g, CX + Math.cos(a) * 2.8, 11.7, CZ + Math.sin(a) * 2.8, a, 0.78, pal, isLod1, false);
    const aOpp = a + Math.PI / 3;
    if (i % 2 === 0) {
      stampBlackberry(g, CX + Math.cos(aOpp) * 2.6, 11.4, CZ + Math.sin(aOpp) * 2.6, pal, isLod1);
    } else {
      stampRaspberry(g, CX + Math.cos(aOpp) * 2.6, 11.5, CZ + Math.sin(aOpp) * 2.6, pal, isLod1);
    }
  }
}

/**
 * Sculpts a bright fresh mint leaf crown rising from the center of the tart.
 */
function buildCenterMintCrown(g, pal, isLod1) {
  // Short central mint stem anchored solidly into the cream cushion
  strand(
    g,
    [
      [CX, 11, CZ],
      [CX, 13, CZ],
      [CX, 15, CZ],
    ],
    pal.mintDark,
    0,
    'foliage'
  );

  // 4 radiating, gently cupped bright mint leaves
  const leaves = [
    { angle: 0.45, len: 5.4, width: 2.1, baseY: 13.4, archH: 2.4, tipDrop: 0.9 },
    { angle: 2.02, len: 5.2, width: 2.0, baseY: 13.6, archH: 2.3, tipDrop: 0.8 },
    { angle: 3.58, len: 5.4, width: 2.1, baseY: 13.4, archH: 2.4, tipDrop: 0.9 },
    { angle: 5.15, len: 4.8, width: 1.9, baseY: 13.8, archH: 2.5, tipDrop: 0.7 },
  ];

  for (let li = 0; li < leaves.length; li += 1) {
    const leaf = leaves[li];
    const ca = Math.cos(leaf.angle);
    const sa = Math.sin(leaf.angle);
    const nx = -sa;
    const nz = ca;
    const steps = isLod1 ? 6 : 10;

    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const dist = t * leaf.len;
      const yCenter = leaf.baseY + Math.sin(t * Math.PI) * leaf.archH - t * t * leaf.tipDrop;
      const halfW = leaf.width * Math.sin(Math.pow(t, 0.75) * Math.PI);
      const wSpan = Math.ceil(halfW);

      for (let w = -wSpan; w <= wSpan; w += 1) {
        if (Math.abs(w) > halfW + 0.15) continue;
        // Slight upward leaf cupping along edges
        const cup = Math.abs(w) * 0.25;
        const gx = Math.round(CX + ca * dist + nx * w);
        const gz = Math.round(CZ + sa * dist + nz * w);
        const gy = Math.round(yCenter + cup);
        if (gy >= GRID_H) continue;

        let col = pal.mintMid(gx, gy, gz);
        if (w === 0) {
          col = pal.mintDark(gx, gy, gz);
        } else if (t > 0.55 || Math.abs(w) >= halfW - 0.5) {
          col = pal.mintBright(gx, gy, gz);
        }
        g.set(gx, gy, gz, col, 'foliage');
      }
    }
  }

  // Two tiny upright young mint bud leaves at the very apex (gy = 15..17)
  strand(
    g,
    [
      [CX, 14, CZ],
      [CX + 1, 16, CZ + 1],
      [CX + 2, 17, CZ + 1],
    ],
    pal.mintBright,
    0,
    'foliage'
  );
  strand(
    g,
    [
      [CX, 14, CZ],
      [CX - 1, 16, CZ - 1],
      [CX - 2, 17, CZ - 1],
    ],
    pal.mintBright,
    0,
    'foliage'
  );
}

/**
 * Applies fine powdered sugar dusting across the crust rim, berry shoulders,
 * and select mint edges in LOD0 only (skipped in LOD1 for vertex reduction).
 */
function applyPowderedSugarDusting(g, pal, isLod1) {
  if (isLod1) return;

  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 16.2) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const h = hash2D(x, z, 97);
      // Light, natural sifted sugar distribution
      if (h < 0.87) continue;

      // Find highest occupied voxel in this column above the plate
      for (let y = GRID_H - 2; y >= 9; y -= 1) {
        if (g.isSolid(x, y, z)) {
          // Dust on crust top (y = 9) or upper berry/leaf shoulders (y >= 12)
          if (y === 9 || (y >= 12 && y <= 15 && h > 0.91)) {
            g.set(x, y, z, pal.sugarDust(x, y, z));
          }
          break;
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const pal = {
    porcelain: paint('glaze', 0xf6f0e4),
    porcelainWarm: paint('glaze', 0xe6dcc8),
    porcelainRim: paint('glaze', 0xfffaf0),
    laceGold: paint('metal', 0xd8b46a),

    crustMid: paint('plaster', 0xd49a4a),
    crustToasted: paint('plaster', 0xb37028),
    crustCrumb: paint('plaster', 0xe8be78),

    creamBase: paint('silk', 0xf5e8cf),
    creamBright: paint('silk', 0xfcf5e6),
    creamPeak: paint('silk', 0xfffcf5),
    creamShadow: paint('silk', 0xe2cfb0),
    vanillaSpeck: paint('ashlar', 0x4b3626),

    strawberryRuby: paint('glaze', 0xc91e28),
    strawberryGloss: paint('glaze', 0xf04850),
    strawberryDeep: paint('glaze', 0x8a1019),
    berrySeed: paint('plaster', 0xf0c854),

    blueberryIndigo: paint('glaze', 0x293666),
    blueberryDeep: paint('glaze', 0x1a2142),
    blueberryBloom: paint('glaze', 0x5c73ad),

    raspberryCrimson: paint('fur', 0xb81c48),
    raspberryBright: paint('fur', 0xd93262),
    raspberryDeep: paint('fur', 0x7a0f2f),

    blackberryDark: paint('glaze', 0x221730),
    blackberryMid: paint('glaze', 0x36244a),
    blackberryPlum: paint('glaze', 0x52396e),

    mintDark: paint('silk', 0x1f6634),
    mintMid: paint('silk', 0x33944c),
    mintBright: paint('silk', 0x62c76e),

    sugarDust: paint('plaster', 0xfaf8f5),
  };

  // 1. Lace-rimmed cream porcelain dessert plate grounded at gy = 0
  buildPorcelainPlate(g, pal, isLod1);

  // 2. Fluted golden-baked shortcrust pastry shell
  buildPastryShell(g, pal);

  // 3. Thick velvety whipped vanilla cream filling with piped swirl rosettes
  buildWhippedCream(g, pal, isLod1);

  // 4. Concentric rings of glossy ruby strawberries, blueberries, raspberries, blackberries
  buildBerryRings(g, pal, isLod1);

  // 5. Bright fresh mint leaves crowning the center
  buildCenterMintCrown(g, pal, isLod1);

  // 6. Powdered sugar dusting (LOD0 only)
  applyPowderedSugarDusting(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
