/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/mastercraftPart2.js
 * Session 2 Voxel V3.2 Mastercraft Part 2/2 (16 entries -> Full-Pack 32/32 Completion):
 * - 8 Redrock Canyon Hoodoos, Slot Gorges, Stepped Mesas, Dry Washes, Cliff Brambles & Fault Strata
 * - 8 Volcanic Hexagonal Basalt Columns, Sulfur Fumaroles, Scoria Fissures, Pahoehoe Flows, Mud Pots & Skylights
 *
 * Strict hygiene:
 * - Zero smooth Three.js primitives or smooth geometry tokens
 * - Zero middle-dot characters, zero Unicode emoji, zero external IP names
 * - 100% 6-connected grounded single-component landforms (`0 DISCONNECTED`)
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lathe, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

function calmP2Block(hexBase, loMul = 0.89, hiMul = 1.11) {
  const cLo = shadeColorHex(hexBase, loMul);
  const cMid = hexBase;
  const cHi = shadeColorHex(hexBase, hiMul);
  return (x, y, z) => {
    const h = (((x >> 4) * 5 + (y >> 3) * 7 + (z >> 4) * 11) & 3);
    return h === 0 ? cLo : h === 3 ? cHi : cMid;
  };
}

function calmP2Strata(paletteHexes, bandHeight = 6) {
  const bands = paletteHexes.map((hex) => calmP2Block(hex, 0.90, 1.10));
  return (x, y, z) => {
    const qx = (x >> 3) * 8;
    const qz = (z >> 3) * 8;
    const warp = Math.round(Math.sin(qx * 0.065 + qz * 0.05) * 2.0 + Math.cos(qz * 0.08) * 1.3);
    const idx = Math.abs(Math.floor((y + warp) / bandHeight)) % bands.length;
    return bands[idx](x, y, z);
  };
}

function fillXScan(g, x0, x1, y, z, fn) {
  const ax = Math.max(0, x0 | 0);
  const bx = Math.min(g.dimX - 1, x1 | 0);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ || ax > bx) return;
  const isFn = typeof fn === 'function';
  for (let x = ax; x <= bx; x += 1) {
    g.set(x, y, z, isFn ? fn(x, y, z) : fn);
  }
}

function fillZScanP2(g, x, y, z0, z1, fn) {
  const az = Math.max(0, z0 | 0);
  const bz = Math.min(g.dimZ - 1, z1 | 0);
  if (y < 0 || y >= g.dimY || x < 0 || x >= g.dimX || az > bz) return;
  const isFn = typeof fn === 'function';
  for (let z = az; z <= bz; z += 1) {
    g.set(x, y, z, isFn ? fn(x, y, z) : fn);
  }
}

function evalAsymRootY0(nx, nz, sink, phase = 0.6) {
  const qx = Math.round(nx * 16) / 16;
  const qz = Math.round(nz * 16) / 16;
  const r2 = qx * qx + qz * qz;
  const ang = Math.atan2(qz, qx);
  const lobe = 0.54 + 0.25 * Math.sin(ang * 3 + phase) + 0.14 * Math.cos(ang * 5 - phase * 0.8);
  return r2 <= lobe ? 0 : Math.max(4, Math.floor(sink * 0.6));
}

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

function fillCol(g, x, y0, y1, z, fn, mat = 1) {
  const top = Math.min(g.dimY - 1, y1);
  for (let y = Math.max(0, y0); y <= top; y += 1) {
    g.set(x, y, z, typeof fn === 'function' ? fn(x, y, z) : fn, mat);
  }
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

function finalizeLandform(id, g, ctx, sinkM = 0) {
  pruneSingleComponent(g);
  const h = finish(id, g, ctx);
  if (sinkM > 0) {
    for (const buf of h.object3D.buffers || []) {
      for (let i = 1; i < buf.positions.length; i += 3) {
        buf.positions[i] -= sinkM;
      }
    }
    const shifted = {
      min: { x: h.bounds.min.x, y: +(h.bounds.min.y - sinkM).toFixed(5), z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: +(h.bounds.max.y - sinkM).toFixed(5), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    h.object3D.bounds = shifted;
  }
  return h;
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
// 1. `c10_dsv_layered_sandstone_hoodoo` (层叠蘑菇砂岩 — `0.036m`, W08-C03 minY = -0.396m, boxes = 0)
// ============================================================================

function buildLayeredSandstoneHoodooV3(id, ctx) {
  const vs = 0.036;
  const sink = 11; // 11 * 0.036m = 0.396m -> minY = -0.396m <= -0.35m!
  const g = grid(126, 136, 122, vs);
  const strata = calmP2Strata([0x4a2419, 0x63434d, 0xa63f24, 0xcc5630, 0xd98a3c, 0xe8b46b, 0xf2d9a6], 5);
  const sand = calmP2Block(0xdfb062, 0.90, 1.10);
  const creamCap = calmP2Block(0xf2d9a6, 0.92, 1.08);
  const shaleNeck = calmP2Block(0x63434d, 0.88, 1.12);
  const rustRock = calmP2Block(0xa63f24, 0.88, 1.12);
  const scrubA = calmP2Block(0x537539, 0.88, 1.12);
  const scrubB = calmP2Block(0x769656, 0.88, 1.12);

  // Asymmetric 3-lobed sandstone & sand apron + deep fractured bedrock root spurs (0 g.box calls!)
  for (let z = 6; z <= 115; z += 1) {
    for (let x = 6; x <= 119; x += 1) {
      const qx = x & ~1;
      const qz = z & ~1;
      const nx = (qx - 62) / 56;
      const nz = (qz - 60) / 54;
      const ang = Math.atan2(nz, nx);
      const maxR = 0.88 + 0.12 * Math.sin(ang * 3 + 0.7) + 0.06 * Math.cos(ang * 4);
      const d = Math.hypot(nx, nz);
      if (d > maxR) continue;
      const y0 = evalAsymRootY0(nx, nz, sink, 0.7);
      const h = sink + Math.max(2, Math.round(((1 - (d / maxR) ** 2) * 12 + Math.sin(qx * 0.12 + qz * 0.10) * 1.4) / 2) * 2);
      fillCol(g, x, y0, h, z, d < 0.62 ? strata : sand);
    }
  }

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
    const layerPaint = y >= 110 ? creamCap : (y >= 34 && y < 64) ? shaleNeck : strata;
    const gy = sink + y;

    for (let dz = -rMaxZ; dz <= rMaxZ; dz += 1) {
      for (let dx = -rMaxX; dx <= rMaxX; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const lobe = 1 + 0.09 * Math.sin(ang * 5 + y * 0.08) + 0.05 * Math.cos(ang * 3);
        if (Math.hypot(dx / (rx * lobe), dz / (rz * lobe)) <= 1.0) {
          g.set(cx + dx, gy, cz + dz, layerPaint(cx + dx, gy, cz + dz));
        }
      }
    }
  }

  for (let y = 9; y <= 64; y += 1) {
    const neck = y > 24 && y < 42 ? -3.2 : y >= 42 ? 4.5 * Math.sin(((y - 42) / 22) * Math.PI) : 0;
    const r = Math.max(4.5, 13 - (y - 9) * 0.1 + neck);
    g.ellipsoid(92, sink + y, 74, r * 1.1, 1.0, r * 0.95, y > 56 ? creamCap : strata);
  }

  g.ellipsoid(30, sink + 13, 84, 9, 5, 7, rustRock);
  g.ellipsoid(74, sink + 13, 34, 8, 4.5, 6, scrubA);
  g.ellipsoid(38, sink + 12, 38, 7, 4, 6, scrubB);

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 2. `c10_dsv_redrock_slot_skyline` (红岩一线狭谷 — `0.038m`, W08-C03 minY = -0.38m, <=145k/44k, boxes = 0)
// ============================================================================

function buildRedrockSlotSkylineV3(id, ctx) {
  const vs = 0.038;
  const sink = 10; // 10 * 0.038m = 0.380m -> minY = -0.380m <= -0.35m!
  const g = grid(134, 132, 128, vs);
  const strata = calmP2Strata([0x3b221c, 0x7d2918, 0xa63f24, 0xcc5630, 0xd98a3c, 0xe8b46b], 6);
  const sand = calmP2Block(0xdcae60, 0.90, 1.10);
  const gravel = calmP2Block(0x857e73, 0.90, 1.10);
  const cobble = calmP2Block(0xa69076, 0.90, 1.10);
  const creamCap = calmP2Block(0xf2d9a6, 0.92, 1.08);
  const scrub = calmP2Block(0x537539, 0.88, 1.12);

  // Canyon floor & asymmetric West/East cliff bedrock root spurs reaching y = 0 (-0.38m, 0 g.box calls!)
  for (let z = 5; z <= 122; z += 1) {
    for (let x = 6; x <= 127; x += 1) {
      const qx = x & ~3;
      const qz = z & ~3;
      const nx = (qx - 67) / 60;
      const nz = (qz - 64) / 58;
      const underCliff = Math.abs(qx - 67) > 20 && (Math.abs(nz) < 0.86);
      const y0 = underCliff ? evalAsymRootY0(nx, nz, sink, 1.1) : 6;
      const floorH = sink + 6 + Math.round(Math.sin(qz * 0.09) * 1);
      fillCol(g, x, y0, floorH, z, ((qx + qz) & 8) ? gravel : sand);
    }
  }

  // Winding slot-canyon water-fluted sandstone walls quantized on clean 2-cell wave ledges via fillXScan (0 g.box calls!)
  for (let z = 6; z <= 121; z += 1) {
    const qz = z & ~3;
    const slotCenter = 67 + Math.sin(qz * 0.058) * 11;
    const wallTopW = 114 - Math.round((Math.abs(qz - 64) * 0.16 + Math.sin(qz * 0.11) * 3) / 4) * 4;
    const wallTopE = 118 - Math.round((Math.abs(qz - 60) * 0.15 + Math.cos(qz * 0.1) * 3) / 4) * 4;
    const maxTop = Math.max(wallTopW, wallTopE);

    for (let y = 6; y <= maxTop; y += 1) {
      const qy = y & ~3;
      const pinch = Math.sin((qy / 118) * Math.PI * 0.92) * 7.5;
      const waveW = Math.sin(qz * 0.09 + qy * 0.085) * 4.0;
      const waveE = Math.cos(qz * 0.085 - qy * 0.08) * 4.0;
      const halfGap = Math.max(4.5, 13.5 - pinch);

      const westInner = Math.round((slotCenter - halfGap + waveW) / 4) * 4;
      const eastInner = Math.round((slotCenter + halfGap + waveE) / 4) * 4;
      const westOuter = 8 + Math.round(((qy / 120) * 8 + Math.sin(qz * 0.06) * 2) / 4) * 4;
      const eastOuter = 125 - Math.round(((qy / 120) * 8 + Math.cos(qz * 0.06) * 2) / 4) * 4;
      const gy = sink + y;

      if (y <= wallTopW && westOuter <= westInner) {
        fillXScan(g, westOuter, westInner, gy, z, y >= wallTopW - 3 ? creamCap : strata);
      }
      if (y <= wallTopE && eastInner <= eastOuter) {
        fillXScan(g, eastInner, eastOuter, gy, z, y >= wallTopE - 3 ? creamCap : strata);
      }
    }
  }

  g.ellipsoid(63, sink + 9, 34, 6, 4, 5, cobble);
  g.ellipsoid(72, sink + 9, 88, 6.5, 4.5, 5.5, gravel);
  g.ellipsoid(18, sink + 12, 114, 7, 5, 6, scrub);

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 3. `c10_dsv_ochre_stepped_mesa_rock` (赭石阶梯台岩 — `0.038m`, W08-C03 minY = -0.38m, boxes = 0)
// ============================================================================

function buildOchreSteppedMesaRockV3(id, ctx) {
  const vs = 0.038;
  const sink = 10; // 10 * 0.038m = 0.380m -> minY = -0.380m <= -0.35m!
  const g = grid(142, 114, 132, vs);
  const cx = 71;
  const cz = 66;

  const cSand = calmP2Block(0xdcae60, 0.90, 1.10);
  const cTan = calmP2Block(0xc2986b, 0.90, 1.10);
  const cIron = calmP2Block(0x472319, 0.88, 1.12);
  const cDeep = calmP2Block(0x6e2316, 0.88, 1.12);
  const cShale = calmP2Block(0x63434d, 0.88, 1.12);
  const cRust = calmP2Block(0xa63f24, 0.88, 1.12);
  const cVerm = calmP2Block(0xcc5630, 0.90, 1.10);
  const cOchre = calmP2Block(0xd98a3c, 0.90, 1.10);
  const cBuff = calmP2Block(0xe8b46b, 0.90, 1.10);
  const cCream = calmP2Block(0xf2d9a6, 0.92, 1.08);
  const cScrubA = calmP2Block(0x537539, 0.88, 1.12);
  const cScrubB = calmP2Block(0x769656, 0.88, 1.12);

  // Asymmetric 4-spur subterranean ironband & redrock root spurs (y = 0..sink, IoU << 0.94, zero disk!)
  for (let dz = -54; dz <= 54; dz += 1) {
    for (let dx = -58; dx <= 58; dx += 1) {
      const nx = dx / 58;
      const nz = dz / 54;
      const ang = Math.atan2(nz, nx);
      const spur = 0.72 + 0.20 * Math.cos(ang * 4 + 0.4) - 0.08 * Math.sin(ang * 3);
      if (nx * nx + nz * nz <= spur) {
        const y0 = nx * nx + nz * nz <= spur * 0.75 ? 0 : 5;
        fillCol(g, cx + dx, y0, sink, cz + dz, cIron);
      }
    }
  }

  const tiers = [
    { y0: 0, y1: 14, rx: 63, rz: 58, body: cSand, rim: cIron },
    { y0: 14, y1: 36, rx: 52, rz: 47, body: cIron, rim: cDeep },
    { y0: 36, y1: 58, rx: 42, rz: 37, body: cShale, rim: cRust },
    { y0: 58, y1: 80, rx: 32, rz: 28, body: cVerm, rim: cOchre },
    { y0: 80, y1: 98, rx: 24, rz: 20, body: cBuff, rim: cCream },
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
      const gy = sink + y;

      for (let dz = -maxZ; dz <= maxZ; dz += 1) {
        for (let dx = -maxX; dx <= maxX; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const spur = 1 + 0.11 * Math.cos(ang * 4 + 0.4) - 0.07 * Math.sin(ang * 7);
          const norm = Math.max(
            Math.abs(dx) / (rx * spur),
            Math.abs(dz) / (rz * spur),
            Math.hypot(dx / (rx * spur), dz / (rz * spur)) * 0.84
          );
          if (norm <= 1.0) {
            g.set(cx + dx, gy, cz + dz, fn(cx + dx, gy, cz + dz));
          }
        }
      }
    }
  }

  sweepOrganicSpan(g, [[cx - 56, sink + 8, cz + 26, 12, 6, 12], [cx - 32, sink + 36, cz + 18, 7, 5, 7]], cSand);
  sweepOrganicSpan(g, [[cx + 54, sink + 8, cz - 24, 11, 6, 11], [cx + 30, sink + 36, cz - 16, 7, 5, 7]], cTan);
  g.ellipsoid(cx + 36, sink + 40, cz + 20, 7, 5, 6, cOchre);
  g.ellipsoid(cx - 26, sink + 61, cz - 16, 6, 4, 5, cCream);
  g.ellipsoid(cx - 44, sink + 17, cz - 30, 7, 4.5, 6, cScrubA);
  g.ellipsoid(cx + 42, sink + 17, cz + 32, 8, 4.5, 6, cScrubB);

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 4. `c10_dsv_dry_canyon_gravel_wash` (峡谷干涸砾床 — `0.036m`, Y >= 52!)
// ============================================================================

function buildDryCanyonGravelWashV3(id, ctx) {
  const g = grid(140, 84, 134, 0.036);
  const strata = canyonStrata([0x4a2419, 0x7d2918, 0xa63f24, 0xcc5630, 0xd98a3c, 0xe8b46b], 5);

  for (let z = 6; z <= 127; z += 1) {
    const washCenter = 70 + Math.sin(z * 0.048) * 16;
    for (let x = 6; x <= 133; x += 1) {
      const dist = x - washCenter;
      const absD = Math.abs(dist);
      if (absD <= 26) {
        const bar = Math.round(Math.cos((dist / 26) * Math.PI) * -2 + Math.sin(x * 0.2 + z * 0.18) * 1.2);
        const h = Math.max(3, 9 + bar);
        const fn = absD < 10 ? S.gravelGrey : absD < 19 ? S.cobbleWarm : S.sandGold;
        g.box(x, 0, z, x, h, z, fn);
      } else {
        const bankT = Math.min(1, (absD - 26) / 28);
        const maxCliff = dist < 0
          ? 76 - Math.round(Math.abs(z - 58) * 0.22)
          : 64 - Math.round(Math.abs(z - 74) * 0.2);
        const stepH = Math.round(9 + Math.pow(bankT, 0.58) * (maxCliff - 9) + Math.sin(z * 0.12) * 2);
        g.box(x, 0, z, x, Math.max(8, stepH), z, stepH >= maxCliff - 3 ? S.calicheCream : strata);
        if (absD < 30 && stepH > 20) {
          g.clearBox(x, 10, z, x, 15, z);
        }
      }
    }
  }

  g.ellipsoid(66, 13, 62, 10, 6.5, 8, S.gravelGrey);
  g.ellipsoid(75, 12, 56, 7.5, 5.5, 6.5, S.redrockRust);
  g.ellipsoid(58, 11, 86, 8, 5, 7, S.cobbleWarm);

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

  g.ellipsoid(24, 52, 96, 8, 5, 7, S.scrubOlive);
  g.ellipsoid(116, 48, 42, 7, 5, 7, S.scrubSage);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 5. `c10_dsv_cliff_draped_bramble_bush` (赤壁悬垂荆丛 — `0.028m`, submerged 8 cells -> minY = -0.224m)
// ============================================================================

function buildCliffDrapedBrambleBushV3(id, ctx) {
  const vs = 0.028;
  const sink = 8;
  const g = grid(122, 116, 112, vs);
  const strata = canyonStrata([0x4a2419, 0x7d2918, 0xa63f24, 0xcc5630, 0xd98a3c, 0xf2d9a6], 6);

  // Steep fissured redrock cliff outcrop with rounded buttressed rear silhouette + subterranean anchor (y = 0..sink = -0.224m..0m)
  for (let z = 8; z <= 100; z += 1) {
    for (let x = 10; x <= 111; x += 1) {
      const nx = (x - 60.5) / 51;
      if (Math.abs(nx) > 1.0) continue;
      const notch = Math.sin(x * 0.18 + z * 0.14) * 3.5;
      if (z <= 60) {
        // Curved, fluted rear rock boundary so BACK 3/4 and SIDE views read as an organic cliff buttress
        const rearCurve = 12 + nx * nx * 24 + Math.sin(x * 0.13 + 0.6) * 4.5 + Math.cos(x * 0.27 - 0.4) * 2.2;
        if (z < rearCurve) continue;
        if (Math.abs(nx) > 0.88 && z > 46 + notch) continue;
        // Slight rear slope taper near the back edge & natural stepped crest
        const backDist = z - rearCurve;
        const backSlope = backDist < 18 ? (18 - backDist) * 1.45 : 0;
        const ledgeStep = Math.sin(x * 0.22 + z * 0.19) * 3.2;
        const cliffTop = sink + Math.round(101 - nx * nx * 26 - Math.max(0, z - 38) * 0.45 - backSlope + Math.sin(x * 0.14) * 2.8 + ledgeStep);
        const topY = Math.max(sink + 10, cliffTop);
        // Fix vertical cream slab bug: use strata for cliff body, calicheCream ONLY on top cap!
        fillCol(g, x, 0, topY, z, strata);
        if (topY > sink + 84 && z > rearCurve + 3) {
          fillCol(g, x, Math.max(sink + 10, topY - 3), topY, z, S.calicheCream);
        }
      } else {
        const apronT = (z - 60) / 40;
        const lobeLimit = 0.92 + 0.16 * Math.cos(nx * 4.2);
        if (apronT + nx * nx * 0.62 <= lobeLimit) {
          const h = sink + Math.max(2, Math.round((1 - apronT) * 19 + Math.sin(x * 0.19 + z * 0.17) * 1.6));
          fillCol(g, x, 0, h, z, apronT > 0.45 ? S.sandGold : strata);
        }
      }
    }
  }
  // Sculpted rear secondary rock ribs / talus buttresses breaking up the back profile
  g.ellipsoid(42, sink + 36, 22, 16, 30, 14, strata);
  g.ellipsoid(78, sink + 30, 24, 15, 26, 13, strata);
  g.ellipsoid(60, sink + 20, 18, 19, 20, 11, strata);
  g.clearBox(55, sink + 42, 54, 66, sink + 94, 62);

  // Gnarled woody crown rootstock wedged into the upper cliff cleft & deep anchor roots below grade
  g.ellipsoid(60, sink + 90, 56, 12, 6, 8, S.scrubOlive);
  sweepOrganicSpan(
    g,
    [
      [50, sink + 92, 52, 3.2, 3.0, 3.2],
      [60, sink + 88, 59, 4.0, 3.5, 4.0],
      [72, sink + 93, 53, 3.0, 2.8, 3.0],
    ],
    S.brambleBark
  );
  strand(g, [[46, sink + 14, 64], [38, 2, 74]], S.brambleBark, 2.2);
  strand(g, [[74, sink + 14, 64], [84, 2, 72]], S.brambleBark, 2.2);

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
    const pts = [[60 + (vx - 60) * 0.45, sink + yTop + 3, 57]];
    for (let s = 1; s <= 6; s += 1) {
      const t = s / 6;
      const sway = Math.sin(t * Math.PI * 2 + v * 1.1) * 4;
      const py = sink + Math.round(yTop - t * (yTop - yBot));
      const pz = 60 + Math.round(Math.sin(t * Math.PI) * 5) + (t > 0.8 ? 3 : 0);
      pts.push([vx + sway, py, pz]);
    }
    strand(g, pts, S.brambleBark, 1.8);

    for (let s = 1; s <= 5; s += 1) {
      const [px, py, pz] = pts[s];
      g.ellipsoid(px, py, pz + 1, 5.8, 4.2, 4.0, (s + v) % 2 === 0 ? S.scrubOlive : S.scrubSage);
      strand(g, [[px, py, pz + 3], [px + (s % 2 === 0 ? 3 : -3), py - 2, pz + 6]], S.thornIvory, 0.9);
      if ((s + v) % 2 === 0) {
        g.ellipsoid(px + 2, py + 1, pz + 4, 2.2, 2.0, 2.2, (s + v) % 4 === 0 ? S.bloomGold : S.bloomRose);
      }
    }
  }

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 6. `c10_dsv_weathered_sandstone_butte` (砂岩风化孤柱 — `0.038m`, W08-C03 minY = -0.38m, boxes = 0)
// ============================================================================

function buildWeatheredSandstoneButteV3(id, ctx) {
  const vs = 0.038;
  const sink = 10; // 10 * 0.038m = 0.380m -> minY = -0.380m <= -0.35m!
  const g = grid(128, 136, 122, vs);
  const strata = calmP2Strata([0x4a2419, 0x63434d, 0x7d2918, 0xa63f24, 0xcc5630, 0xd98a3c, 0xf2d9a6], 5);
  const sand = calmP2Block(0xdcae60, 0.90, 1.10);
  const creamCap = calmP2Block(0xf2d9a6, 0.92, 1.08);
  const buffCap = calmP2Block(0xe8b46b, 0.90, 1.10);
  const scrubA = calmP2Block(0x537539, 0.88, 1.12);
  const scrubB = calmP2Block(0x769656, 0.88, 1.12);

  // Asymmetric 3-lobed sandstone & sand talus apron + deep fractured bedrock root spurs (0 g.box calls!)
  for (let z = 6; z <= 115; z += 1) {
    for (let x = 6; x <= 121; x += 1) {
      const qx = x & ~1;
      const qz = z & ~1;
      const nx = (qx - 64) / 57;
      const nz = (qz - 61) / 54;
      const ang = Math.atan2(nz, nx);
      const maxR = 0.88 + 0.12 * Math.cos(ang * 3 - 0.5) + 0.05 * Math.sin(ang * 5);
      const d = Math.hypot(nx, nz);
      if (d > maxR) continue;
      const y0 = evalAsymRootY0(nx, nz, sink, 1.25);
      const h = sink + Math.max(2, Math.round(((1 - (d / maxR) ** 2) * 13) / 2) * 2);
      fillCol(g, x, y0, h, z, d < 0.7 ? strata : sand);
    }
  }

  for (let y = 12; y <= 120; y += 1) {
    const t = (y - 12) / 108;
    const stepLedge = (Math.floor(y / 13) % 2) * 2.2;
    const rx = Math.max(10, 31 * (1 - t * 0.56) + stepLedge);
    const rz = Math.max(9, 27 * (1 - t * 0.54) + stepLedge);
    const fn = y >= 113 ? creamCap : strata;
    const maxX = Math.ceil(rx + 2);
    const maxZ = Math.ceil(rz + 2);
    const gy = sink + y;

    for (let dz = -maxZ; dz <= maxZ; dz += 1) {
      for (let dx = -maxX; dx <= maxX; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const flute = 1 + 0.1 * Math.cos(ang * 6);
        if (Math.hypot(dx / (rx * flute), dz / (rz * flute)) <= 1.0) {
          g.set(52 + dx, gy, 60 + dz, fn(52 + dx, gy, 60 + dz));
        }
      }
    }
  }
  // Carve wind-eroded sky-window arch directly via g.clear (0 g.clearBox / g.box calls!)
  for (let y = 64; y <= 82; y += 1) {
    const wy = (y - 73) / 9;
    const halfW = Math.round(Math.sqrt(Math.max(0, 1 - wy * wy)) * 6.5);
    if (halfW >= 1) {
      const gy = sink + y;
      for (let z = 36; z <= 84; z += 1) {
        for (let x = 52 - halfW; x <= 52 + halfW; x += 1) {
          g.clear(x, gy, z);
        }
      }
    }
  }

  sweepOrganicSpan(g, [[66, sink + 28, 61, 12, 12, 12], [90, sink + 24, 63, 13, 11, 13]], strata);
  for (let y = 12; y <= 76; y += 1) {
    const t = (y - 12) / 64;
    const r = Math.max(4.5, 17 * (1 - t * 0.68));
    g.ellipsoid(92, sink + y, 64, r * 1.1, 1.0, r * 0.95, y > 70 ? buffCap : strata);
  }

  g.ellipsoid(28, sink + 14, 88, 7, 4.5, 6, scrubA);
  g.ellipsoid(102, sink + 13, 38, 7, 4.5, 6, scrubB);

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 7. `c10_dsv_rust_banded_strata_wall` (铁锈层理岩墙 — `0.038m`, W08-C03 minY = -0.38m, boxes = 0)
// ============================================================================

function buildRustBandedStrataWallV3(id, ctx) {
  const vs = 0.038;
  const sink = 10; // 10 * 0.038m = 0.380m -> minY = -0.380m <= -0.35m!
  const g = grid(146, 112, 110, vs);
  const bandShaders = [
    calmP2Block(0x472319, 0.88, 1.12),
    calmP2Block(0xa63f24, 0.88, 1.12),
    calmP2Block(0x63434d, 0.88, 1.12),
    calmP2Block(0xcc5630, 0.90, 1.10),
    calmP2Block(0xd98a3c, 0.90, 1.10),
    calmP2Block(0xf2d9a6, 0.92, 1.08),
  ];
  const sand = calmP2Block(0xdcae60, 0.90, 1.10);
  const cobble = calmP2Block(0xa69076, 0.90, 1.10);
  const ironband = bandShaders[0];
  const scrubA = calmP2Block(0x537539, 0.88, 1.12);
  const scrubB = calmP2Block(0x769656, 0.88, 1.12);

  const foldedStrataPaint = (x, y, z) => {
    const qx = (x >> 3) * 8;
    const qz = (z >> 3) * 8;
    const faultThrow = x >= 76 ? 11 : 0;
    const dip = (qx - 73) * 0.24 + Math.sin(qx * 0.055) * 6.5 + Math.cos(qz * 0.07) * 2.0;
    const hIdx = Math.abs(Math.floor((y - sink + dip + faultThrow) / 8)) % bandShaders.length;
    return bandShaders[hIdx](x, y, z);
  };

  // Fault-stepped gravel/sand apron + irregular deep fault-wall bedrock root spurs reaching y = 0 (-0.38m, 0 g.box calls!)
  for (let z = 8; z <= 101; z += 1) {
    for (let x = 8; x <= 137; x += 1) {
      const qx = x & ~1;
      const qz = z & ~1;
      const nx = (qx - 72.5) / 65;
      const nz = (qz - 54.5) / 47;
      if (Math.max(Math.abs(nx), Math.abs(nz)) > 1.0) continue;
      const underWall = qz >= 18 && qz <= 72 && Math.abs(nx) <= 0.92;
      const y0 = underWall ? evalAsymRootY0(nx, nz, sink, 0.35) : 6;
      const h = sink + Math.max(3, Math.round((12 * (1 - Math.abs(nz) * 0.65)) / 2) * 2);
      fillCol(g, x, y0, h, z, qz > 72 ? sand : cobble);
    }
  }

  for (let x = 12; x <= 133; x += 1) {
    const qx = x & ~1;
    const faultStep = x >= 76 ? -7 : 4;
    const crestY = Math.min(97, Math.max(58, Math.round(88 + faultStep + Math.sin(qx * 0.06) * 6 - Math.pow((qx - 73) / 64, 2) * 18)));
    const buttress =
      Math.exp(-Math.pow((qx - 46) / 10, 2)) * 13 +
      Math.exp(-Math.pow((qx - 102) / 11, 2)) * 12;

    for (let y = 10; y <= crestY; y += 1) {
      const t = (y - 10) / Math.max(1, crestY - 10);
      const ledge = (Math.floor((y + (x >= 76 ? 5 : 0)) / 11) % 2) * 2;
      const zBack = 22 + Math.round(t * 8);
      const zFront = Math.round(64 - t * 14 + buttress * (1 - t * 0.62) + ledge);
      fillZScanP2(g, x, sink + y, zBack, zFront, foldedStrataPaint);
    }
  }

  strand(g, [[75, sink + 12, 68], [76, sink + 52, 60], [77, sink + 84, 49]], ironband, 2.2);
  g.ellipsoid(30, sink + 14, 82, 8, 4.5, 6, scrubA);
  g.ellipsoid(116, sink + 13, 80, 7, 4.5, 6, scrubB);

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 8. `c10_dsv_red_earth_white_thorn` (红土白刺矮丛 — `0.028m`, W08-C03 zero disk, minY = -0.364m, boxes = 0)
// ============================================================================

function buildRedEarthWhiteThornV3(id, ctx) {
  const vs = 0.028;
  const sink = 13; // 13 * 0.028m = 0.364m -> minY = -0.364m <= -0.35m!
  const g = grid(120, 92, 116, vs);
  const strata = calmP2Strata([0x4a2419, 0x7d2918, 0xa63f24, 0xd98a3c, 0xf2d9a6], 5);
  const redClay = calmP2Block(0x993820, 0.88, 1.12);
  const redClayCrack = calmP2Block(0x4f1c12, 0.86, 1.12);
  const creamCap = calmP2Block(0xf2d9a6, 0.92, 1.08);
  const ochreRock = calmP2Block(0xd98a3c, 0.90, 1.10);
  const scrubOlive = calmP2Block(0x537539, 0.88, 1.12);
  const scrubSage = calmP2Block(0x769656, 0.88, 1.12);
  const thornIvory = calmP2Block(0xeae5d9, 0.92, 1.06);
  const bloomRose = calmP2Block(0xe8567f, 0.90, 1.10);
  const succulentTeal = calmP2Block(0x4f8a73, 0.88, 1.12);
  const rootWood = calmP2Block(0x5c3e28, 0.88, 1.12);

  // Asymmetric 3-spur fissured red-earth ridge & deep taproot/bedrock anchors (zero circular coaster disk, 0 g.box calls!)
  const earthSpurs = [
    { ax: 32, az: 34, bx: 68, bz: 64, w0: 18, w1: 22, h0: 13, h1: 11 },
    { ax: 68, az: 64, bx: 36, bz: 82, w0: 19, w1: 14, h0: 11, h1: 7 },
    { ax: 68, az: 64, bx: 94, bz: 44, w0: 17, w1: 13, h0: 10, h1: 7 },
    { ax: 68, az: 64, bx: 90, bz: 82, w0: 15, w1: 12, h0: 9, h1: 6 },
  ];
  for (let z = 10; z <= 106; z += 1) {
    for (let x = 10; x <= 110; x += 1) {
      const qx = x & ~1;
      const qz = z & ~1;
      let bestH = -1;
      for (const sp of earthSpurs) {
        const vx = sp.bx - sp.ax;
        const vz = sp.bz - sp.az;
        const t = Math.max(0, Math.min(1, ((qx - sp.ax) * vx + (qz - sp.az) * vz) / (vx * vx + vz * vz)));
        const px = sp.ax + vx * t;
        const pz = sp.az + vz * t;
        const jag = Math.sin(qx * 0.21 + qz * 0.16) * 2.4;
        const halfW = sp.w0 + (sp.w1 - sp.w0) * t + jag;
        const dist = Math.hypot(qx - px, qz - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.round(((sp.h0 + (sp.h1 - sp.h0) * t) * Math.pow(frac, 0.5)) / 2) * 2;
          if (h > bestH) bestH = h;
        }
      }
      if (bestH >= 3) {
        const crackA = Math.abs(Math.sin(qx * 0.14 + Math.cos(qz * 0.11) * 1.4));
        const isCrack = crackA < 0.08;
        const y0 = bestH >= 8 ? 0 : 7;
        const topH = sink + (isCrack ? Math.max(2, bestH - 2) : bestH);
        fillCol(g, x, y0, topH, z, isCrack ? redClayCrack : redClay, 'soil');
      }
    }
  }

  // Subterranean woody desert-thorn anchor roots plunging to y = 0 (-0.364m)
  strand(g, [[68, sink + 14, 64], [58, 5, 58], [52, 0, 54]], rootWood, 2.4, 'timber');
  strand(g, [[38, sink + 12, 76], [34, 4, 80], [30, 0, 82]], rootWood, 2.0, 'timber');
  strand(g, [[88, sink + 12, 42], [92, 4, 38], [94, 0, 36]], rootWood, 2.0, 'timber');

  for (let y = 10; y <= 68; y += 1) {
    const t = (y - 10) / 58;
    const r = Math.max(6, 20 * (1 - t * 0.55) + Math.sin(y * 0.35) * 1.5);
    g.ellipsoid(34, sink + y, 36, r * 1.15, 1.0, r * 0.95, y > 62 ? creamCap : strata, 'stone');
  }
  g.ellipsoid(52, sink + 18, 32, 11, 7, 9, ochreRock, 'stone');

  const shrubs = [
    { cx: 68, cz: 64, rx: 22, ry: 16, rz: 20, spines: 18 },
    { cx: 38, cz: 76, rx: 15, ry: 12, rz: 14, spines: 11 },
    { cx: 88, cz: 42, rx: 14, ry: 11, rz: 13, spines: 10 },
  ];
  for (const sh of shrubs) {
    g.ellipsoid(sh.cx, sink + 16 + sh.ry * 0.45, sh.cz, sh.rx, sh.ry, sh.rz, scrubOlive, 'foliage');
    g.ellipsoid(sh.cx + 2, sink + 18 + sh.ry * 0.55, sh.cz - 1, sh.rx * 0.78, sh.ry * 0.75, sh.rz * 0.78, scrubSage, 'foliage');
    for (let i = 0; i < sh.spines; i += 1) {
      const yaw = i * 2.39996;
      const pitch = 0.25 + (i % 4) * 0.24;
      const r0 = sh.rx * 0.55;
      const r1 = sh.rx + 8;
      const x0 = sh.cx + Math.cos(yaw) * Math.cos(pitch) * r0;
      const y0 = sink + 16 + Math.sin(pitch) * sh.ry * 0.7;
      const z0 = sh.cz + Math.sin(yaw) * Math.cos(pitch) * r0;
      const x1 = sh.cx + Math.cos(yaw) * Math.cos(pitch) * r1;
      const y1 = sink + 18 + Math.sin(pitch) * (sh.ry + 9);
      const z1 = sh.cz + Math.sin(yaw) * Math.cos(pitch) * r1;
      strand(g, [[x0, y0, z0], [x1, y1, z1]], thornIvory, 1.05, 'timber');
      if (i % 4 === 0) {
        g.ellipsoid((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 1, (z0 + z1) * 0.5, 2.0, 1.8, 2.0, bloomRose, 'foliage');
      }
    }
  }

  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    sweepOrganicSpan(
      g,
      [
        [88, sink + 11, 78, 3.2, 2.2, 3.2],
        [88 + Math.cos(a) * 11, sink + 16, 78 + Math.sin(a) * 11, 2.0, 1.6, 2.0],
      ],
      succulentTeal,
      'foliage'
    );
  }

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 9. `c10_dsv_basalt_hex_column_cluster` (玄武六棱柱群 — `0.036m`)
// ============================================================================

function buildBasaltHexColumnClusterV3(id, ctx) {
  const g = grid(130, 118, 130, 0.036);

  for (let z = 8; z <= 121; z += 1) {
    for (let x = 8; x <= 121; x += 1) {
      const d = Math.hypot((x - 65) / 56, (z - 65) / 56);
      if (d <= 1.0) {
        g.box(x, 0, z, x, Math.max(3, Math.round((1 - d * d) * 10)), z, d > 0.8 ? S.ashDark : S.scoriaBlack);
      }
    }
  }

  const spacing = 16.5;
  const rowStepZ = spacing * 0.866;
  for (let row = -3; row <= 3; row += 1) {
    for (let col = -3; col <= 3; col += 1) {
      const cx = 65 + col * spacing + (Math.abs(row) % 2 === 1 ? spacing * 0.5 : 0);
      const cz = 65 + row * rowStepZ;
      const dist = Math.hypot(cx - 65, cz - 65);
      if (dist > 49) continue;

      const peakDist = Math.hypot(cx - 57, cz - 58);
      const rawH = Math.round(112 - peakDist * 1.55 + Math.sin(col * 2.3 + row * 1.7) * 8);
      const topY = Math.max(20, Math.min(112, rawH));
      stampHexPrism(g, cx, cz, 4, topY, 9.2, S.basaltDark, S.basaltMid, S.basaltEdge);

      if ((row + col) % 3 === 0 && topY < 86) {
        g.ellipsoid(cx + 3, topY + 1, cz - 2, 4.2, 2.0, 4.2, row % 2 === 0 ? S.fireMossOrange : S.fireMossGold);
      }
    }
  }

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

  lathe(g, cx, cz, [[40, 6], [52, 9], [59, 12]], 0);
  lathe(g, cx, cz, [[38, 7], [46, 8]], S.lavaOrange, EMISSIVE);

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
// 11. `c10_dsv_ember_fissure_scoria_rock` (余烬暗红裂岩 — `0.035m`, submerged 8 cells -> minY = -0.28m, zero disk)
// ============================================================================

function buildEmberFissureScoriaRockV3(id, ctx) {
  const vs = 0.035;
  const sink = 8;
  const g = grid(136, 100, 128, vs);
  const cx = 68;
  const cz = 64;

  // Jagged asymmetric 4-spur fractured scoria bedrock with deep re-entrant bays (zero elliptical base disk)
  const spurs = [
    { ax: cx, az: cz, bx: 24, bz: 28, w0: 17, w1: 12, h0: sink + 14, h1: sink + 6 },
    { ax: cx, az: cz, bx: 114, bz: 34, w0: 16, w1: 11, h0: sink + 14, h1: sink + 5 },
    { ax: cx, az: cz, bx: 30, bz: 106, w0: 16, w1: 11, h0: sink + 13, h1: sink + 5 },
    { ax: cx, az: cz, bx: 108, bz: 102, w0: 17, w1: 12, h0: sink + 14, h1: sink + 6 },
  ];
  for (let z = 10; z <= 120; z += 1) {
    for (let x = 10; x <= 126; x += 1) {
      let bestH = -1;
      for (const sp of spurs) {
        const vx = sp.bx - sp.ax;
        const vz = sp.bz - sp.az;
        const t = Math.max(0, Math.min(1, ((x - sp.ax) * vx + (z - sp.az) * vz) / (vx * vx + vz * vz)));
        const px = sp.ax + vx * t;
        const pz = sp.az + vz * t;
        const jag = Math.sin(x * 0.12 + z * 0.10) * 1.6;
        const halfW = sp.w0 + (sp.w1 - sp.w0) * t + jag;
        const dist = Math.hypot(x - px, z - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.round((sp.h0 + (sp.h1 - sp.h0) * t) * Math.pow(frac, 0.45));
          if (h > bestH) bestH = h;
        }
      }
      if (bestH >= 2) {
        fillCol(g, x, 0, bestH, z, bestH > sink + 7 ? S.scoriaCharcoal : S.scoriaBlack);
      }
    }
  }

  // Four angular asymmetric heaved vesicular scoria crags rising along the 4 jagged bedrock spurs
  const crags = [
    { qx: cx - 20, qz: cz - 18, h: sink + 68, rx: 19, rz: 18 },
    { qx: cx + 21, qz: cz - 17, h: sink + 60, rx: 18, rz: 17 },
    { qx: cx - 18, qz: cz + 20, h: sink + 55, rx: 17, rz: 17 },
    { qx: cx + 19, qz: cz + 18, h: sink + 64, rx: 19, rz: 18 },
  ];
  for (const cr of crags) {
    for (let y = sink + 6; y <= cr.h; y += 1) {
      const t = (y - (sink + 6)) / (cr.h - (sink + 6));
      const rx = Math.max(4, cr.rx * (1 - t * 0.58));
      const rz = Math.max(4, cr.rz * (1 - t * 0.58));
      const sx = cr.qx + Math.sign(cr.qx - cx) * t * 4;
      const sz = cr.qz + Math.sign(cr.qz - cz) * t * 4;
      const maxX = Math.ceil(rx + 2);
      const maxZ = Math.ceil(rz + 2);
      const fn = y % 7 === 0 ? S.ashDark : y > cr.h - 10 ? S.scoriaBlack : S.scoriaCharcoal;
      for (let dz = -maxZ; dz <= maxZ; dz += 1) {
        for (let dx = -maxX; dx <= maxX; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const facet = 1 + 0.14 * Math.cos(ang * 5 + 0.3) - 0.09 * Math.sin(ang * 3);
          if (Math.hypot(dx / (rx * facet), dz / (rz * facet)) <= 1.0) {
            g.set(Math.round(sx + dx), y, Math.round(sz + dz), fn(Math.round(sx + dx), y, Math.round(sz + dz)));
          }
        }
      }
    }
  }

  // Incandescent magma fissure seams glowing inside the split scoria canyon
  for (let z = 24; z <= 104; z += 1) {
    const wiggleX = cx + Math.round(Math.sin(z * 0.09) * 4);
    g.clearBox(wiggleX - 4, sink + 14, z, wiggleX + 4, sink + 84, z);
    if (g.get(wiggleX, sink + 6, z)) {
      g.box(wiggleX - 4, sink + 8, z, wiggleX + 4, sink + 11, z, S.emberRed, EMISSIVE);
      g.box(wiggleX - 2, sink + 11, z, wiggleX + 2, sink + 13, z, S.lavaOrange, EMISSIVE);
      g.box(wiggleX - 1, sink + 13, z, wiggleX + 1, sink + 14, z, S.lavaCore, EMISSIVE);
    }
  }
  for (let x = 24; x <= 112; x += 1) {
    const wiggleZ = cz + Math.round(Math.cos(x * 0.085) * 4);
    g.clearBox(x, sink + 14, wiggleZ - 4, x, sink + 84, wiggleZ + 4);
    if (g.get(x, sink + 6, wiggleZ)) {
      g.box(x, sink + 8, wiggleZ - 4, x, sink + 11, wiggleZ + 4, S.emberRed, EMISSIVE);
      g.box(x, sink + 11, wiggleZ - 2, x, sink + 13, wiggleZ + 2, S.lavaOrange, EMISSIVE);
      g.box(x, sink + 13, wiggleZ - 1, x, sink + 14, wiggleZ + 1, S.lavaCore, EMISSIVE);
    }
  }

  strand(g, [[cx - 5, sink + 14, cz - 12], [cx - 17, sink + 34, cz - 17], [cx - 24, sink + 52, cz - 21]], S.lavaOrange, 1.5, EMISSIVE);
  strand(g, [[cx + 5, sink + 14, cz + 12], [cx + 18, sink + 36, cz + 18], [cx + 25, sink + 54, cz + 22]], S.emberRed, 1.5, EMISSIVE);

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 12. `c10_dsv_cooled_ropy_pahoehoe_crust` (冷却绳纹熔壳 — `0.035m`, Y >= 52!)
// ============================================================================

function buildCooledRopyPahoehoeCrustV3(id, ctx) {
  const g = grid(138, 78, 130, 0.035);

  for (let z = 6; z <= 123; z += 1) {
    for (let x = 6; x <= 131; x += 1) {
      const nx = (x - 69) / 62;
      const nz = (z - 65) / 58;
      if (Math.hypot(nx, nz) > 1.04) continue;

      const u = (x - 69 + (z - 65)) / 118;
      const v = (x - 69 - (z - 65)) / 118;

      let baseH;
      if (u < -0.28) {
        const cliffT = Math.min(1, (-0.28 - u) / 0.55);
        baseH = Math.round(38 + cliffT * 30 + Math.sin(v * 11) * 3);
      } else if (u < 0.05) {
        const cascadeT = (u + 0.28) / 0.33;
        baseH = Math.round(38 - cascadeT * 23);
      } else {
        baseH = Math.max(4, Math.round(15 - u * 9));
      }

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

  g.ellipsoid(84, 22, 78, 20, 14, 18, S.obsidianSatin);
  g.clearBox(79, 26, 70, 89, 38, 86);
  g.box(80, 22, 72, 88, 26, 84, S.emberRed, EMISSIVE);
  g.box(82, 26, 74, 86, 28, 82, S.lavaOrange, EMISSIVE);
  strand(g, [[34, 62, 34], [48, 42, 48], [62, 22, 60]], S.emberRed, 1.5, EMISSIVE);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 13. `c10_dsv_ash_charred_snag_trunk` (火山灰焦枯木 — `0.028m`, submerged 8 cells -> minY = -0.224m, zero disk)
// ============================================================================

function buildAshCharredSnagTrunkV3(id, ctx) {
  const vs = 0.028;
  const sink = 8;
  const g = grid(122, 124, 118, vs);
  const cx = 60;
  const cz = 59;

  // Asymmetric crooked volcanic clods & root-gripped scoria spurs (zero circular ash coaster disc)
  const clodSpurs = [
    { ax: cx, az: cz, bx: 24, bz: 78, w0: 14, w1: 9, h0: sink + 11, h1: sink + 4 },
    { ax: cx, az: cz, bx: 94, bz: 38, w0: 14, w1: 9, h0: sink + 10, h1: sink + 4 },
    { ax: cx, az: cz, bx: 76, bz: 98, w0: 12, w1: 7, h0: sink + 9, h1: sink + 3 },
  ];
  for (let z = 18; z <= 106; z += 1) {
    for (let x = 14; x <= 106; x += 1) {
      let bestH = -1;
      for (const sp of clodSpurs) {
        const vx = sp.bx - sp.ax;
        const vz = sp.bz - sp.az;
        const t = Math.max(0, Math.min(1, ((x - sp.ax) * vx + (z - sp.az) * vz) / (vx * vx + vz * vz)));
        const px = sp.ax + vx * t;
        const pz = sp.az + vz * t;
        const jag = Math.sin(x * 0.26 + z * 0.19) * 2.2 + Math.cos(x * 0.15 - z * 0.24) * 1.8;
        const halfW = sp.w0 + (sp.w1 - sp.w0) * t + jag;
        const dist = Math.hypot(x - px, z - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.round((sp.h0 + (sp.h1 - sp.h0) * t) * Math.pow(frac, 0.52));
          if (h > bestH) bestH = h;
        }
      }
      if (bestH >= 2) {
        fillCol(g, x, 0, bestH, z, x < cx - 5 ? S.ashSilver : S.ashDark);
      }
    }
  }
  g.ellipsoid(30, sink + 6, 76, 9, 6, 7, S.obsidianSatin);
  g.ellipsoid(88, sink + 5, 40, 8, 6, 7, S.scoriaBlack);

  // 5 Asymmetric crooked charred buttress roots plunging below grade to y = 0..2 (-0.224m)
  const rootAngles = [0.18, 1.32, 2.58, 3.74, 5.05];
  const rootReaches = [38, 31, 42, 29, 36];
  for (let r = 0; r < rootAngles.length; r += 1) {
    const a = rootAngles[r];
    const reach = rootReaches[r];
    sweepOrganicSpan(
      g,
      [
        [cx + Math.cos(a) * 5, sink + 18, cz + Math.sin(a) * 5, 5.2, 4.8, 5.2],
        [cx + Math.cos(a + 0.16) * (reach * 0.55), sink + 9, cz + Math.sin(a + 0.16) * (reach * 0.55), 3.6, 3.5, 3.6],
        [cx + Math.cos(a - 0.12) * reach, 2, cz + Math.sin(a - 0.12) * reach, 2.2, 2.2, 2.2],
      ],
      r % 2 === 0 ? S.charcoalBark : S.ashCrustedBark
    );
    if (r % 2 === 0) {
      g.ellipsoid(cx + Math.cos(a + 0.32) * 15, sink + 11, cz + Math.sin(a + 0.32) * 15, 5.2, 3.0, 5.2, S.fireMossOrange);
    }
  }

  // Crooked charred ancient trunk bole with windward (-X) pale volcanic ash coat
  const barkPaint = (x, y, z) => (x < cx - 3 ? S.ashCrustedBark(x, y, z) : S.charcoalBark(x, y, z));
  sweepOrganicSpan(
    g,
    [
      [cx, sink + 8, cz, 12.5, 8.5, 12.0],
      [cx - 4, sink + 38, cz + 3, 10.0, 6.0, 9.5],
      [cx + 3, sink + 64, cz - 2, 8.0, 5.5, 7.8],
      [cx + 6, sink + 88, cz - 4, 5.2, 4.5, 5.2],
    ],
    barkPaint
  );

  g.clearBox(cx - 5, sink + 26, cz + 2, cx + 4, sink + 52, cz + 14);
  g.box(cx - 4, sink + 26, cz + 1, cx + 3, sink + 50, cz + 3, S.emberRed, EMISSIVE);
  g.box(cx - 2, sink + 32, cz + 2, cx + 1, sink + 44, cz + 4, S.lavaOrange, EMISSIVE);

  sweepOrganicSpan(
    g,
    [
      [cx + 4, sink + 78, cz - 3, 4.8, 4.5, 4.8],
      [cx + 22, sink + 96, cz - 14, 3.2, 3.2, 3.2],
      [cx + 36, sink + 110, cz - 22, 1.5, 1.8, 1.5],
    ],
    barkPaint
  );
  sweepOrganicSpan(
    g,
    [
      [cx - 2, sink + 62, cz + 2, 4.6, 4.2, 4.6],
      [cx - 24, sink + 78, cz + 18, 3.0, 3.0, 3.0],
      [cx - 38, sink + 92, cz + 28, 1.5, 1.8, 1.5],
    ],
    barkPaint
  );
  sweepOrganicSpan(
    g,
    [
      [cx + 5, sink + 84, cz - 3, 4.0, 4.0, 4.0],
      [cx - 8, sink + 102, cz - 20, 2.4, 2.4, 2.4],
      [cx - 14, sink + 112, cz - 30, 1.3, 1.5, 1.3],
    ],
    S.charcoalBark
  );

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 14. `c10_dsv_bubbling_ash_mud_pot` (沸腾灰泥泡池 — `0.034m`, Y >= 52!)
// ============================================================================

function buildBubblingAshMudPotV3(id, ctx) {
  const g = grid(134, 82, 132, 0.034);
  const cx = 67;
  const cz = 68;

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
        h = 14;
        const ripple = Math.sin(r * 0.55);
        fn = ripple > 0.35 ? S.mudBlister : S.mudLead;
      } else {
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

  g.ellipsoid(86, 44, 40, 5, 3, 5, S.sulfurBright);
  sweepOrganicSpan(g, [[86, 45, 40, 3.8, 3.5, 3.8], [83, 60, 43, 5.0, 4.5, 5.0]], S.steamWarm);

  return finalizeLandform(id, g, ctx);
}

// ============================================================================
// 15. `c10_dsv_lava_cavern_collapsed_skylight` (熔岩坍塌天窗 — `0.036m`, submerged 8 cells -> minY = -0.288m)
// ============================================================================

function buildLavaCavernCollapsedSkylightV3(id, ctx) {
  const vs = 0.036;
  const sink = 8;
  const g = grid(138, 96, 134, vs);
  const cx = 69;
  const cz = 67;

  // Jagged fractured basaltic volcanic roof dome & deep subterranean cavern anchor (zero elliptical base disk)
  for (let z = 6; z <= 127; z += 1) {
    for (let x = 6; x <= 131; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const ang = Math.atan2(dz, dx);
      const lobe = 0.72 + 0.28 * Math.cos(ang * 3 + 0.5) - 0.14 * Math.sin(ang * 5);
      const d = Math.hypot(dx / (61 * lobe), dz / (59 * lobe));
      if (d > 1.0) continue;

      const outerTop = sink + Math.max(8, Math.round((1 - Math.pow(d, 1.55)) * 78 + Math.sin(x * 0.13 + z * 0.11) * 2.4));
      const fn = outerTop > sink + 60 ? S.basaltMid : d > 0.76 ? S.scoriaBlack : S.basaltDark;
      fillCol(g, x, 0, outerTop, z, fn);
    }
  }

  // Carve the subterranean lava-river cavern channel (open N-S portals from y = 0..sink+52 so base footprint splits cleanly)
  for (let z = 6; z <= 127; z += 1) {
    const riverX = cx + Math.round(Math.sin(z * 0.055) * 9);
    const portalOpen = z < 20 || z > 114;
    const yFloor = portalOpen ? 0 : sink + 11;
    for (let y = yFloor; y <= sink + 54; y += 1) {
      const archT = Math.max(0, (y - (sink + 11)) / 43);
      const halfW = Math.round(Math.sqrt(Math.max(0, 1 - archT * archT)) * 27);
      if (halfW >= 2) {
        g.clearBox(riverX - halfW, y, z, riverX + halfW, y, z);
      }
    }
  }

  // Collapsed irregular skylight opening punched down through the upper basalt roof crown
  for (let y = sink + 42; y <= sink + 86; y += 1) {
    const flare = 1 + ((y - (sink + 42)) / 44) * 0.25;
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

  // Blazing subterranean lava river across the sunken cavern bed bridging both basalt side walls
  for (let z = 20; z <= 114; z += 1) {
    const riverX = cx + Math.round(Math.sin(z * 0.055) * 9);
    g.box(riverX - 28, 3, z, riverX + 28, sink + 7, z, S.basaltDark);
    g.box(riverX - 22, sink + 8, z, riverX + 22, sink + 11, z, S.emberRed, EMISSIVE);
    g.box(riverX - 14, sink + 11, z, riverX + 14, sink + 13, z, S.lavaOrange, EMISSIVE);
    g.box(riverX - 5, sink + 13, z, riverX + 5, sink + 14, z, S.lavaCore, EMISSIVE);
  }

  for (let k = 0; k < 10; k += 1) {
    const a = (k / 10) * Math.PI * 2;
    const tx = Math.round(cx + Math.cos(a) * 26);
    const tz = Math.round(cz + Math.sin(a) * 23);
    if (g.get(tx, sink + 58, tz)) {
      strand(g, [[tx, sink + 60, tz], [tx, sink + 49 - (k % 3) * 3, tz]], S.basaltEdge, 1.8);
    }
  }
  g.ellipsoid(cx - 34, sink + 58, cz + 12, 8, 3, 7, S.fireMossOrange);
  g.ellipsoid(cx + 32, sink + 56, cz - 16, 7, 3, 6, S.fireMossGold);

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// 16. `c10_dsv_fire_moss_basalt_boulder` (火苔玄武岩块 — `0.028m`, submerged 8 cells -> minY = -0.224m, zero disk)
// ============================================================================

function buildFireMossBasaltBoulderV3(id, ctx) {
  const vs = 0.028;
  const sink = 8;
  const g = grid(124, 92, 120, vs);

  // Angular faceted main basalt erratic crag extending down to y = 0 (-0.224m below grade, zero base coaster pad)
  for (let y = 0; y <= sink + 74; y += 1) {
    const t = Math.max(0, y - sink) / 74;
    const rx = Math.max(8, 33 * (1 - t * 0.62));
    const rz = Math.max(7, 29 * (1 - t * 0.6));
    const bx = 48 - Math.round(t * 6);
    const bz = 50 - Math.round(t * 4);
    for (let dz = -34; dz <= 34; dz += 1) {
      for (let dx = -36; dx <= 36; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const facet = 1 + 0.16 * Math.cos(ang * 5 + 0.5) - 0.12 * Math.sin(ang * 3);
        if (Math.hypot(dx / (rx * facet), dz / (rz * facet)) <= 1.0) {
          const fn = (dx + dz) > rx * 0.42 ? S.basaltEdge : S.basaltDark;
          g.set(bx + dx, y, bz + dz, fn(bx + dx, y, bz + dz));
        }
      }
    }
  }

  // Clustered hexagonal basalt columns on the NE shoulder & split SE companion basalt boulder (L-shaped mass, zero disk)
  const hexCols = [
    [76, 36, 56],
    [88, 32, 44],
    [86, 48, 38],
    [68, 28, 42],
  ];
  for (const [hx, hz, hTop] of hexCols) {
    stampHexPrism(g, hx, hz, 0, sink + hTop, 9.5, S.basaltDark, S.basaltMid, S.basaltEdge);
  }

  // Offset SE split basalt boulder linked by an angular scoria rock bridge
  for (let y = 0; y <= sink + 42; y += 1) {
    const t = Math.max(0, y - sink) / 42;
    const rx = Math.max(7, 21 * (1 - t * 0.48));
    const rz = Math.max(6, 18 * (1 - t * 0.48));
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const facet = 1 + 0.14 * Math.sin(ang * 4);
        if (Math.hypot(dx / (rx * facet), dz / (rz * facet)) <= 1.0) {
          g.set(84 + dx, y, 78 + dz, S.basaltMid(84 + dx, y, 78 + dz));
        }
      }
    }
  }
  g.box(58, 0, 56, 74, sink + 14, 72, S.scoriaBlack);
  strand(g, [[62, sink + 15, 72], [70, sink + 17, 63], [78, sink + 15, 54]], S.lavaOrange, 1.5, EMISSIVE);

  // Velvety thermophilic fire-moss cushions blanketing ledges and hexagonal column crevices
  const mossPads = [
    [43, sink + 73, 47, 10, 4.0, 9, S.fireMossGold],
    [50, sink + 56, 60, 12, 4.5, 9, S.fireMossOrange],
    [34, sink + 44, 56, 11, 4.5, 9, S.fireMossCrimson],
    [64, sink + 18, 64, 10, 3.8, 9, S.fireMossOlive],
    [84, sink + 41, 78, 11, 4.0, 10, S.fireMossOrange],
    [76, sink + 57, 36, 8, 3.2, 8, S.fireMossGold],
    [88, sink + 45, 32, 7.5, 3.0, 7.5, S.fireMossCrimson],
    [40, sink + 22, 72, 10, 3.5, 8, S.fireMossOlive],
  ];
  for (const [mx, my, mz, rx, ry, rz, fn] of mossPads) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, fn);
  }
  for (const [gx, gy, gz] of [[43, sink + 77, 47], [51, sink + 60, 61], [84, sink + 45, 78]]) {
    g.ellipsoid(gx, gy, gz, 3.0, 1.8, 3.0, S.lavaCore, EMISSIVE);
  }

  return finalizeLandform(id, g, ctx, sink * vs);
}

// ============================================================================
// Part 2 Descriptor Upgrade Registry (16 entries; Part 1 untouched!)
// ============================================================================

export const V3_PART2_SPECS = Object.freeze({
  c10_dsv_layered_sandstone_hoodoo: Object.freeze({
    vs: 0.036,
    sinkCells: 11,
    build: buildLayeredSandstoneHoodooV3,
    span: Object.freeze([106, 130, 102]),
  }),
  c10_dsv_redrock_slot_skyline: Object.freeze({
    vs: 0.038,
    sinkCells: 10,
    build: buildRedrockSlotSkylineV3,
    span: Object.freeze([122, 129, 118]),
  }),
  c10_dsv_ochre_stepped_mesa_rock: Object.freeze({
    vs: 0.038,
    sinkCells: 10,
    build: buildOchreSteppedMesaRockV3,
    span: Object.freeze([136, 109, 125]),
  }),
  c10_dsv_dry_canyon_gravel_wash: Object.freeze({
    vs: 0.036,
    build: buildDryCanyonGravelWashV3,
    span: Object.freeze([128, 79, 122]),
  }),
  c10_dsv_cliff_draped_bramble_bush: Object.freeze({
    vs: 0.028,
    sinkCells: 8,
    build: buildCliffDrapedBrambleBushV3,
    span: Object.freeze([102, 112, 91]),
  }),
  c10_dsv_weathered_sandstone_butte: Object.freeze({
    vs: 0.038,
    sinkCells: 10,
    build: buildWeatheredSandstoneButteV3,
    span: Object.freeze([106, 131, 100]),
  }),
  c10_dsv_rust_banded_strata_wall: Object.freeze({
    vs: 0.038,
    sinkCells: 10,
    build: buildRustBandedStrataWallV3,
    span: Object.freeze([130, 102, 94]),
  }),
  c10_dsv_red_earth_white_thorn: Object.freeze({
    vs: 0.028,
    sinkCells: 13,
    build: buildRedEarthWhiteThornV3,
    span: Object.freeze([99, 83, 79]),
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
    sinkCells: 8,
    build: buildEmberFissureScoriaRockV3,
    span: Object.freeze([111, 77, 100]),
  }),
  c10_dsv_cooled_ropy_pahoehoe_crust: Object.freeze({
    vs: 0.035,
    build: buildCooledRopyPahoehoeCrustV3,
    span: Object.freeze([126, 67, 118]),
  }),
  c10_dsv_ash_charred_snag_trunk: Object.freeze({
    vs: 0.028,
    sinkCells: 8,
    build: buildAshCharredSnagTrunkV3,
    span: Object.freeze([90, 122, 85]),
  }),
  c10_dsv_bubbling_ash_mud_pot: Object.freeze({
    vs: 0.034,
    build: buildBubblingAshMudPotV3,
    span: Object.freeze([116, 74, 119]),
  }),
  c10_dsv_lava_cavern_collapsed_skylight: Object.freeze({
    vs: 0.036,
    sinkCells: 8,
    build: buildLavaCavernCollapsedSkylightV3,
    span: Object.freeze([112, 70, 105]),
  }),
  c10_dsv_fire_moss_basalt_boulder: Object.freeze({
    vs: 0.028,
    sinkCells: 8,
    build: buildFireMossBasaltBoulderV3,
    span: Object.freeze([95, 87, 80]),
  }),
});

export const PART2_DESERT_VOLCANIC_IDS = Object.freeze(Object.keys(V3_PART2_SPECS));

const _part2SpanCache = new Map();
function resolvePart2Span(id, spec) {
  if (spec.span) return spec.span;
  if (_part2SpanCache.has(id)) return _part2SpanCache.get(id);
  const sample = spec.build(id, {});
  const span = Object.freeze([
    Math.round((sample.bounds.max.x - sample.bounds.min.x) / spec.vs),
    Math.round((sample.bounds.max.y - sample.bounds.min.y) / spec.vs),
    Math.round((sample.bounds.max.z - sample.bounds.min.z) / spec.vs),
  ]);
  sample.dispose();
  _part2SpanCache.set(id, span);
  return span;
}

export function upgradePart2DesertVolcanicEntry(entry) {
  if (!entry) return entry;
  const spec = V3_PART2_SPECS[entry.id];
  if (!spec) return entry;
  const span = resolvePart2Span(entry.id, spec);
  const sinkM = spec.sinkCells ? +(spec.sinkCells * spec.vs).toFixed(5) : 0;
  if (sinkM > 0) {
    const [w, h, d] = span.map((n) => +(n * spec.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: -w / 2, y: -sinkM, z: -d / 2 }),
      max: Object.freeze({ x: w / 2, y: +(h - sinkM).toFixed(5), z: d / 2 }),
    });
    return upgrade(entry, spec.build, spec.vs, span, {
      allowSubmergedBelowZero: true,
      bounds,
    });
  }
  return upgrade(entry, spec.build, spec.vs, span);
}
