/**
 * @file src/content/packs/props_wilds/monster_camp_props/campPropsA.js
 * Props 1-4 of `pack_monster_camp_props`:
 *   1. mprop_goblin_roast_spit_cauldron
 *   2. mprop_orc_war_horn_gong_stand
 *   3. mprop_kobold_tallow_candle_minecart
 *   4. mprop_boarfolk_hide_war_drum
 *
 * Reuses VoxelCraftGrid + VoxelV3SurfaceCraft (`strand`, `paint`, `finish`) and
 * shared primitives from `monster_lairs_t1_t3/lairBuilders.js`.
 * Zero Three.js imports, zero matte_voxel, 6-connected `strand()` ropes/chains,
 * strictly grounded at y = 0 with zero dropped voxels.
 */

import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  drawBarrel,
  drawBeam,
  drawBoneCurve,
  drawCap,
  drawGroundPad,
  drawRockMound,
  drawSkull,
  hash2,
  hash3,
  makeLairGrid,
  makePalettes,
  mixHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

/**
 * 6-connected closed rope lashing loop built on `strand()`, guaranteeing zero dropped voxels.
 */
export function drawConnectedLashing(g, cx, cy, cz, radius, wraps, colorFn, matKey = 'thatch', tiltAmp = 0.55) {
  const segs = Math.max(16, Math.round(radius * 10));
  for (let w = 0; w < wraps; w += 1) {
    const wy = cy + (w - (wraps - 1) * 0.5) * 1.1;
    const pts = [];
    for (let s = 0; s <= segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const tilt = Math.sin(a + w * 1.35) * tiltAmp;
      pts.push([
        Math.round(cx + Math.cos(a) * radius),
        Math.round(wy + tilt),
        Math.round(cz + Math.sin(a) * radius),
      ]);
    }
    strand(g, pts, colorFn, 0, matKey);
  }
}

/**
 * 6-connected chain rendered via `strand()` with readable alternating link nubs.
 */
export function drawConnectedChain(g, p0, p1, sag, colorFn, matKey = 'iron') {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const dist = Math.hypot(dx, dy, dz);
  const segs = Math.max(8, Math.ceil(dist * 1.4));
  const pts = [];
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    pts.push([
      Math.round(p0[0] + dx * t),
      Math.round(p0[1] + dy * t - Math.sin(t * Math.PI) * sag),
      Math.round(p0[2] + dz * t),
    ]);
  }
  strand(g, pts, colorFn, 0, matKey);
  // Alternating side nubs welded directly onto main strand
  for (let i = 1; i < pts.length - 1; i += 2) {
    const [lx, ly, lz] = pts[i];
    const ox = ((i >> 1) & 1) === 0 ? 1 : 0;
    const oz = ((i >> 1) & 1) === 0 ? 0 : 1;
    if (g.inBounds(lx + ox, ly, lz + oz)) {
      g.set(lx + ox, ly, lz + oz, colorFn(lx + ox, ly, lz + oz), matKey);
    }
  }
}

/**
 * 6-connected horizontal circular ring drawn via `strand()`.
 */
export function drawConnectedRing(g, cx, cy, cz, radius, colorFn, matKey = 'iron', rBrush = 0, segMul = 10) {
  const segs = Math.max(20, Math.round(radius * segMul));
  const pts = [];
  for (let s = 0; s <= segs; s += 1) {
    const a = (s / segs) * Math.PI * 2;
    pts.push([
      Math.round(cx + Math.cos(a) * radius),
      Math.round(cy),
      Math.round(cz + Math.sin(a) * radius),
    ]);
  }
  strand(g, pts, colorFn, rBrush, matKey);
}

/**
 * Grounded ember & flame mound seated directly on `yBase`.
 */
export function drawEmberFire(g, cx, yBase, cz, radius, maxFlameH, coreFn, outerFn, seed = 17) {
  const ir = Math.ceil(radius + 1);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > radius + 0.15) continue;
      const nd = d / Math.max(1, radius);
      const colH = Math.max(1, Math.round((1 - nd * 0.72) * 3.5 + hash2(cx + dx, cz + dz, seed) * 1.4));
      for (let dy = 0; dy < colH; dy += 1) {
        const y = yBase + dy;
        const isChar = nd > 0.76 && dy === 0 && hash2(cx + dx, cz + dz, seed + 5) > 0.42;
        if (isChar) {
          g.set(cx + dx, y, cz + dz, 0x262120, 'stone');
        } else {
          const cf = nd < 0.42 && dy >= 1 ? coreFn : outerFn;
          g.set(cx + dx, y, cz + dz, cf(cx + dx, y, cz + dz), 'emissive_rune');
        }
      }
    }
  }
  // Asymmetric twisting flame tongues welded straight up from the glowing ember bed
  const tongues = [
    [0, 0, maxFlameH, 2.2],
    [-2.0, 1.2, Math.round(maxFlameH * 0.78), 1.5],
    [2.1, -1.4, Math.round(maxFlameH * 0.70), 1.4],
    [0.8, 2.2, Math.round(maxFlameH * 0.56), 1.2],
  ];
  for (let k = 0; k < tongues.length; k += 1) {
    const [ox, oz, fh, r0] = tongues[k];
    const pts = [];
    for (let y = 0; y <= fh; y += 1) {
      const t = y / Math.max(1, fh);
      const wx = cx + ox * (1 - t * 0.45) + Math.sin(t * 4.2 + k * 1.7 + seed) * 1.1;
      const wz = cz + oz * (1 - t * 0.45) + Math.cos(t * 3.7 + k * 2.1 + seed) * 0.9;
      pts.push([Math.round(wx), yBase + 1 + y, Math.round(wz)]);
    }
    for (let i = 0; i < pts.length; i += 1) {
      const [px, py, pz] = pts[i];
      const t = i / Math.max(1, pts.length - 1);
      const r = Math.max(0.55, r0 * (1 - t * 0.72));
      const cf = t < 0.48 ? coreFn : outerFn;
      if (i > 0) {
        strand(g, [pts[i - 1], pts[i]], cf, 0, 'emissive_rune');
      }
      if (r >= 0.95) {
        g.ellipsoid(px, py, pz, r, 0.8, r, cf, 'emissive_rune');
      } else {
        g.set(px, py, pz, cf(px, py, pz), 'emissive_rune');
      }
    }
  }
}

/**
 * Shared finalizer returning prune statistics along with mastercraft handle.
 */
export function finishCampProp(id, g, ctx = {}, extra = {}) {
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = finish(id, g, ctx, {
    ...extra,
    pruneStats,
  });
  return handle;
}

/**
 * Local safe skull stamper guaranteeing 6-connected eyes/jaw to base cranium.
 */
export function drawCampSkull(g, cx, cy, cz, scale, boneFn, opts = {}) {
  drawSkull(g, cx, cy, cz, scale, boneFn, opts);
}

/**
 * 1. `mprop_goblin_roast_spit_cauldron` (~2.0m x 1.8m x 1.7m)
 * Stone fire-ring with glowing embers, skewed lashed timber tripod, hanging
 * cast-iron stew cauldron with bubbling herbal broth & stirring spoon, and
 * rotating iron roast-meat spit on forked oak crutches.
 */
export function buildGoblinRoastSpitCauldron(ctx = {}) {
  const id = 'mprop_goblin_roast_spit_cauldron';
  const VS = 0.025;
  const g = makeLairGrid(84, 74, 76, VS, [
    'stone', 'soil', 'timber', 'endgrain', 'thatch', 'iron',
    'brass', 'plaster', 'fur', 'emissive_rune', 'forged_metal', 'glaze',
  ]);
  const P = makePalettes();
  const meatCrust = paint('fur', 0x7d3a1c, { variance: 0.13 });
  const meatChar = paint('fur', 0x3b1f14, { variance: 0.11 });
  const fatMarble = paint('plaster', 0xd8c39b, { plane: 'xy', variance: 0.09 });
  const ashBed = paint('plaster', 0x5c5854, { plane: 'xz', variance: 0.12 });
  const stewBroth = paint('glaze', 0x8f6b2c, { variance: 0.12 });
  const stewHerb = paint('glaze', 0x4d6b30, { variance: 0.10 });
  const sootIron = paint('metal', 0x2c2d33, { variance: 0.08 });
  const emberDeep = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff6218 : 0xff9b28;

  const cx = 42;
  const cz = 38;

  // Compact scorched packed-earth fire pad + inner ash bed (y = 0..1)
  drawGroundPad(g, cx, cz, 33, 30, 1, P.soilDark, 'soil', {
    edgeColorFn: P.mud,
    pebbleColorFn: P.stoneDark,
    seed: 17,
  });
  drawGroundPad(g, cx, cz, 19, 17, 1, ashBed, 'plaster', {
    edgeColorFn: P.soilDark,
    edgeMatKey: 'soil',
    seed: 21,
  });

  // Irregular faceted stone fire-ring (11 hearth boulders around r = 17..19)
  const rockCount = 11;
  for (let i = 0; i < rockCount; i += 1) {
    const a = (i / rockCount) * Math.PI * 2 + (hash2(i, 3, 19) - 0.5) * 0.18;
    const rad = 16.5 + hash2(i, 7, 19) * 2.4;
    const rx = Math.round(cx + Math.cos(a) * rad);
    const rz = Math.round(cz + Math.sin(a) * rad);
    const brx = 4.2 + hash2(i, 1, 23) * 1.8;
    const bry = 3.2 + hash2(i, 2, 23) * 1.8;
    const brz = 4.0 + hash2(i, 4, 23) * 1.5;
    drawRockMound(g, rx, 1, rz, brx, bry, brz, (i % 3 === 0) ? P.stoneDark : P.stoneXY, {
      matKey: 'stone',
      seed: 31 + i * 5,
    });
  }

  // Charred crossed fire logs seated inside stone ring
  drawBeam(g, [cx - 11, 2, cz - 7], [cx + 10, 4, cz + 6], 1.7, 1.5, P.deadwoodDark, 'timber');
  drawBeam(g, [cx + 10, 2, cz - 8], [cx - 9, 4, cz + 8], 1.7, 1.4, P.deadwood, 'timber');
  drawBeam(g, [cx - 3, 2, cz + 11], [cx + 5, 4, cz - 10], 1.5, 1.3, P.deadwoodDark, 'timber');

  // Glowing ember mound + flames rising around central spit/cauldron axis
  drawEmberFire(g, cx, 2, cz, 10.5, 10, P.emberCore, emberDeep, 43);

  // Skewed 3-legged lashed timber tripod towering over fire ring (apex near y = 58 -> ~1.45-1.65m tall)
  const feet = [
    [cx - 22, 0, cz - 21],
    [cx + 24, 0, cz - 18],
    [cx - 2, 0, cz + 25],
  ];
  const apex = [cx + 1, 56, cz - 1];
  const tips = [
    [cx + 7, 67, cz + 6],
    [cx - 6, 65, cz + 5],
    [cx + 1, 69, cz - 9],
  ];
  for (let i = 0; i < 3; i += 1) {
    // Anchor boulder wedging each tripod foot firmly at y = 0
    drawRockMound(g, feet[i][0], 1, feet[i][2], 3.8, 2.8, 3.6, P.stoneDark, { seed: 60 + i * 11 });
    drawBeam(g, feet[i], tips[i], 1.85, 1.3, i === 1 ? P.barkZY : P.barkXY, 'timber', {
      bendX: (i - 1) * 0.7,
      bendZ: i === 2 ? -0.6 : 0.6,
      knotAmp: 0.35,
      seed: i * 9,
    });
    drawCap(g, tips[i][0], tips[i][1] + 1, tips[i][2], 1.15, P.endgrain, 'endgrain');
  }
  // Heavy crossed rope lashing binding the tripod apex (6-connected strand loop)
  drawConnectedLashing(g, apex[0], apex[1], apex[2], 3.4, 4, P.rope, 'thatch', 0.8);

  // 6-connected iron hanging chain descending from apex straight to cauldron bail arch
  const potCenter = [cx + 1, 24, cz - 1];
  const bailTopY = 39;
  drawConnectedChain(g, [apex[0], apex[1] - 1, apex[2]], [potCenter[0], bailTopY, potCenter[2]], 0, P.iron, 'iron');
  // Forged hook link gripping bail
  g.box(potCenter[0] - 1, bailTopY - 1, potCenter[2] - 1, potCenter[0] + 1, bailTopY + 1, potCenter[2] + 1, P.brass, 'brass');

  // Cast-iron hanging stew cauldron (hollow lip, bulbous soot belly, brass rivet lugs)
  const potBaseY = 18;
  const potTopY = 31;
  const potH = potTopY - potBaseY;
  for (let dy = 0; dy <= potH; dy += 1) {
    const t = dy / potH;
    // Classic rounded kettle belly narrowing slightly to flared neck
    const r = t < 0.72
      ? 5.0 + Math.sin((t / 0.72) * Math.PI * 0.68) * 4.4
      : 8.6 + (t - 0.72) * 3.8;
    const ir = Math.ceil(r + 0.5);
    const y = potBaseY + dy;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (dy <= 1 ? d <= r : (dy >= potH - 2 ? (d >= r - 1.5 && d <= r + 0.25) : d <= r + 0.1)) {
          const isRim = dy === potH;
          const isBottom = dy <= 2;
          g.set(
            potCenter[0] + dx,
            y,
            potCenter[2] + dz,
            isRim ? P.iron(dx, y, dz) : (isBottom ? sootIron(dx, y, dz) : P.ironRust(dx, y, dz)),
            'iron'
          );
        }
      }
    }
  }
  // Bubbling thick amber herbal stew mound inside cauldron mouth (solid glazed broth + meat/herb chunks)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 7.8) {
        const isBubble = hash2(dx + potCenter[0], dz + potCenter[2], 77) > 0.88 && d < 6.4;
        const isHerb = hash2(dx, dz, 83) > 0.80;
        const brothCol = isHerb ? stewHerb(dx, potTopY - 1, dz) : stewBroth(dx, potTopY - 1, dz);
        g.set(potCenter[0] + dx, potTopY - 1, potCenter[2] + dz, brothCol, 'glaze');
        g.set(potCenter[0] + dx, potTopY - 2, potCenter[2] + dz, stewBroth(dx, potTopY - 2, dz), 'glaze');
        if (isBubble) {
          g.set(potCenter[0] + dx, potTopY, potCenter[2] + dz, brothCol, 'glaze');
        }
        if (d < 5.5 && hash2(dx, dz, 91) > 0.90) {
          g.set(potCenter[0] + dx, potTopY, potCenter[2] + dz, meatCrust(dx, potTopY, dz), 'fur');
        }
      }
    }
  }
  // Two riveted brass ear lugs + curved iron bail handle arching to bailTopY
  for (const sx of [-1, 1]) {
    const lugX = potCenter[0] + sx * 9;
    g.box(lugX - (sx > 0 ? 1 : 0), potTopY - 2, potCenter[2] - 1, lugX + (sx > 0 ? 1 : 0), potTopY, potCenter[2] + 1, P.brass, 'brass');
    const archPts = [];
    for (let s = 0; s <= 12; s += 1) {
      const a = (s / 12) * Math.PI * 0.5;
      archPts.push([
        Math.round(potCenter[0] + sx * Math.cos(a) * 9.5),
        Math.round(potTopY - 1 + Math.sin(a) * (bailTopY - (potTopY - 1))),
        potCenter[2],
      ]);
    }
    strand(g, archPts, P.forged_metal ?? P.steel, 0, 'forged_metal');
  }
  // Carved timber stirring spoon jutting diagonally out of the cauldron
  drawBeam(g, [potCenter[0] - 2, potTopY - 2, potCenter[2] + 1], [potCenter[0] - 10, potTopY + 12, potCenter[2] + 7], 0.8, 0.7, P.plankXY, 'timber');
  g.ellipsoid(potCenter[0] - 2, potTopY - 1, potCenter[2] + 1, 1.8, 1.0, 1.4, P.plankXZ, 'timber');

  // Forked oak spit uprights framing the front-shifted roast spit (offset slightly forward +Z so zero clash with pot!)
  const spitY = 17;
  const spitZ = cz + 9;
  const leftPostX = cx - 28;
  const rightPostX = cx + 27;
  for (const [px, lean] of [[leftPostX, 1], [rightPostX, -1]]) {
    drawRockMound(g, px, 1, spitZ, 3.2, 2.3, 3.2, P.stoneDark, { seed: px });
    drawBeam(g, [px, 0, spitZ], [px + lean, spitY - 1, spitZ], 1.5, 1.3, P.barkXY, 'timber');
    // Y-fork cradle prongs embracing the iron spit bar
    drawBeam(g, [px + lean, spitY - 2, spitZ], [px + lean, spitY + 4, spitZ - 3], 0.9, 0.75, P.barkDark, 'timber');
    drawBeam(g, [px + lean, spitY - 2, spitZ], [px + lean, spitY + 4, spitZ + 3], 0.9, 0.75, P.barkDark, 'timber');
    drawConnectedLashing(g, px + lean, spitY - 3, spitZ, 2.2, 2, P.rope, 'thatch', 0.4);
  }
  // Horizontal forged-iron roast spit rod spanning forks + hand crank on right side
  drawBeam(g, [leftPostX - 3, spitY, spitZ], [rightPostX + 6, spitY, spitZ], 0.75, 0.75, P.steel, 'forged_metal');
  // L-crank handle on right end
  drawBeam(g, [rightPostX + 6, spitY, spitZ], [rightPostX + 6, spitY + 7, spitZ], 0.75, 0.75, P.steel, 'forged_metal');
  drawBeam(g, [rightPostX + 6, spitY + 7, spitZ], [rightPostX + 12, spitY + 7, spitZ], 1.1, 1.1, P.plankXY, 'timber');

  // Plump skewered roast haunch / boar carcass centered on front spit
  const meatCx = cx;
  for (let x = meatCx - 10; x <= meatCx + 10; x += 1) {
    const u = (x - meatCx) / 10;
    const bulge = Math.sqrt(Math.max(0.08, 1 - u * u * 0.92));
    const ry = 4.6 * bulge;
    const rz = 4.9 * bulge;
    const ir = Math.ceil(Math.max(ry, rz));
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if ((dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) <= 1.0) {
          const isChar = dy < -1.5 && hash3(x, spitY + dy, spitZ + dz, 37) > 0.35;
          const isFat = Math.abs(Math.sin(x * 0.65 + dz * 0.35)) > 0.86 && dy > -0.5;
          const isTwine = (x === meatCx - 5 || x === meatCx + 5) && ((dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) > 0.68);
          if (isTwine) {
            g.set(x, spitY + dy, spitZ + dz, P.rope(x, spitY + dy, spitZ + dz), 'thatch');
          } else if (isChar) {
            g.set(x, spitY + dy, spitZ + dz, meatChar(x, spitY + dy, spitZ + dz), 'fur');
          } else if (isFat) {
            g.set(x, spitY + dy, spitZ + dz, fatMarble(x, spitY + dy, spitZ + dz), 'plaster');
          } else {
            g.set(x, spitY + dy, spitZ + dz, meatCrust(x, spitY + dy, spitZ + dz), 'fur');
          }
        }
      }
    }
  }
  // Exposed roasted bone knuckle caps on both ends of roast haunch
  g.ellipsoid(meatCx - 11, spitY, spitZ, 1.5, 1.8, 1.8, P.bone, 'plaster');
  g.ellipsoid(meatCx + 11, spitY, spitZ, 1.5, 1.8, 1.8, P.bone, 'plaster');

  // Ground storytelling props: stacked spare firewood logs (rear-left) & gnawed bone (front-right)
  drawBeam(g, [cx - 26, 2, cz - 11], [cx - 19, 2, cz - 2], 1.7, 1.6, P.barkXY, 'timber');
  drawCap(g, cx - 26, 2, cz - 11, 1.3, P.endgrain, 'endgrain');
  drawBeam(g, [cx - 22, 2, cz - 14], [cx - 15, 2, cz - 5], 1.5, 1.5, P.barkDark, 'timber');
  drawCap(g, cx - 22, 2, cz - 14, 1.2, P.endgrain, 'endgrain');
  drawBeam(g, [cx - 24, 5, cz - 12], [cx - 17, 5, cz - 3], 1.4, 1.4, P.barkZY, 'timber');
  drawCap(g, cx - 24, 5, cz - 12, 1.1, P.endgrain, 'endgrain');

  // Scattered clean marrow bone at y = 1..2 on front-right pad edge
  drawBeam(g, [cx + 15, 1, cz + 17], [cx + 22, 2, cz + 21], 0.9, 0.9, P.bone, 'plaster');
  g.ellipsoid(cx + 15, 2, cz + 17, 1.6, 1.3, 1.4, P.boneAged, 'plaster');
  g.ellipsoid(cx + 22, 2, cz + 21, 1.5, 1.3, 1.3, P.bone, 'plaster');

  // Propped iron coal-tongs leaning against front-right stone ring
  drawBeam(g, [cx + 14, 1, cz - 14], [cx + 18, 12, cz - 20], 0.65, 0.65, P.iron, 'forged_metal');
  drawBeam(g, [cx + 15, 1, cz - 14], [cx + 19, 12, cz - 20], 0.65, 0.65, P.ironRust, 'forged_metal');

  return finishCampProp(id, g, ctx);
}

/**
 * 2. `mprop_orc_war_horn_gong_stand` (~2.1m x 1.3m x 2.4m)
 * Iron-bolted oak war-frame holding a beaten hammered-iron raid gong with crimson
 * war-sigil & brass boss, giant curved bone alarm-horn on cradle & skull mallet.
 */
export function buildOrcWarHornGongStand(ctx = {}) {
  const id = 'mprop_orc_war_horn_gong_stand';
  const VS = 0.025;
  const g = makeLairGrid(90, 102, 58, VS, [
    'timber', 'endgrain', 'stone', 'soil', 'iron', 'forged_metal',
    'brass', 'plaster', 'thatch', 'fabric', 'glaze',
  ]);
  const P = makePalettes();
  const darkIron = paint('metal', 0x363a42, { variance: 0.11 });
  const hammeredGong = paint('metal', 0x525761, { variance: 0.13 });
  const crimsonPaint = paint('glaze', 0x992420, { variance: 0.09 });
  const cx = 42;
  const cz = 28;

  // Packed dirt & slate base pad
  drawGroundPad(g, cx, cz, 38, 22, 1, P.soilDark, 'soil', {
    edgeColorFn: P.stoneDark,
    edgeMatKey: 'stone',
    pebbleColorFn: P.stoneXY,
    seed: 11,
  });

  // Twin heavy oak A-frame gantry trestles at x = cx - 22 and x = cx + 22
  const leftX = cx - 22;
  const rightX = cx + 18;
  const beamY = 82;

  for (const ux of [leftX, rightX]) {
    // Grounded timber foot sill + stone anchor blocks
    g.box(ux - 3, 0, cz - 18, ux + 3, 5, cz + 18, P.barkDark, 'timber');
    drawCap(g, ux, 3, cz - 18, 2.5, P.endgrain, 'endgrain');
    drawCap(g, ux, 3, cz + 18, 2.5, P.endgrain, 'endgrain');
    drawRockMound(g, ux, 1, cz - 15, 4.2, 3.0, 4.0, P.stoneDark, { seed: ux + 3 });
    drawRockMound(g, ux, 1, cz + 15, 4.2, 3.0, 4.0, P.stoneXY, { seed: ux + 9 });

    // Heavy splayed A-frame legs converging into upright cap socket
    drawBeam(g, [ux, 3, cz - 14], [ux, beamY + 6, cz - 2], 2.5, 2.1, P.barkXY, 'timber');
    drawBeam(g, [ux, 3, cz + 14], [ux, beamY + 6, cz + 2], 2.5, 2.1, P.barkZY, 'timber');
    // Mid horizontal stretcher + diagonal iron strap gusset
    g.box(ux - 2, 26, cz - 11, ux + 2, 30, cz + 11, P.barkDark, 'timber');
    g.box(ux - 3, 25, cz - 3, ux + 3, 31, cz + 3, P.iron, 'iron');
    g.set(ux - 3, 28, cz - 1, 0xb88f44, 'brass');
    g.set(ux + 3, 28, cz + 1, 0xb88f44, 'brass');
    // Top cap iron collar & forged spike finial
    g.box(ux - 3, beamY - 2, cz - 4, ux + 3, beamY + 7, cz + 4, P.iron, 'iron');
    drawBeam(g, [ux, beamY + 7, cz], [ux, beamY + 14, cz], 1.4, 0.55, P.steel, 'forged_metal');
    // Corner brass rivet studs
    for (const sz of [-4, 4]) {
      g.set(ux - 2, beamY + 1, cz + sz, 0xb88f44, 'brass');
      g.set(ux + 2, beamY + 1, cz + sz, 0xb88f44, 'brass');
    }
  }

  // Heavy double-cantilevered timber crossbeam projecting past both trestles
  g.box(leftX - 11, beamY - 2, cz - 3, rightX + 11, beamY + 4, cz + 3, P.barkXY, 'timber');
  g.box(leftX - 12, beamY - 1, cz - 2, leftX - 10, beamY + 3, cz + 2, P.endgrain, 'endgrain');
  g.box(rightX + 10, beamY - 1, cz - 2, rightX + 12, beamY + 3, cz + 2, P.endgrain, 'endgrain');
  // Forged iron end bands & protruding bone horn spikes on crossbeam tips
  g.box(leftX - 9, beamY - 3, cz - 4, leftX - 6, beamY + 5, cz + 4, P.iron, 'iron');
  g.box(rightX + 6, beamY - 3, cz - 4, rightX + 9, beamY + 5, cz + 4, P.iron, 'iron');
  drawBoneCurve(g, [
    [leftX - 11, beamY + 1, cz, 1.5],
    [leftX - 15, beamY + 5, cz, 1.1],
    [leftX - 17, beamY + 10, cz, 0.65],
  ], P.bone, P.tuskIvory, 'plaster');
  drawBoneCurve(g, [
    [rightX + 11, beamY + 1, cz, 1.5],
    [rightX + 15, beamY + 5, cz, 1.1],
    [rightX + 17, beamY + 10, cz, 0.65],
  ], P.bone, P.tuskIvory, 'plaster');

  // Diagonal timber knee-braces linking uprights to crossbeam underside
  drawBeam(g, [leftX, 64, cz], [leftX + 11, beamY - 2, cz], 1.6, 1.4, P.barkDark, 'timber');
  drawBeam(g, [rightX, 64, cz], [rightX - 11, beamY - 2, cz], 1.6, 1.4, P.barkDark, 'timber');

  // Tattered crimson war pennants fluttering down from outer projecting crossbeam horns
  for (const [px, len, seed] of [[leftX - 8, 22, 3], [rightX + 8, 19, 8]]) {
    for (let dy = 0; dy <= len; dy += 1) {
      const t = dy / len;
      const w = dy < 3 ? 2 : (t > 0.7 ? 1 : 2);
      const swayZ = Math.round(Math.sin(t * 4.2 + seed) * 1.1);
      for (let ox = -w; ox <= w; ox += 1) {
        if (t > 0.78 && ox === 0) continue; // swallowtail notch
        const y = beamY - 2 - dy;
        const z = cz + swayZ;
        if (dy > 0) strand(g, [[px + ox, y + 1, cz + Math.round(Math.sin(((dy - 1) / len) * 4.2 + seed) * 1.1)], [px + ox, y, z]], P.clothRed, 0, 'fabric');
        else g.set(px + ox, y, z, P.brass(px + ox, y, z), 'brass');
      }
    }
  }

  // Two heavy 6-connected iron hanging chains suspending the raid gong
  const gongCx = (leftX + rightX) >> 1;
  const gongCy = 46;
  const gongR = 17.5;
  for (const sx of [-9, 9]) {
    const hangX = gongCx + sx;
    // Iron suspension ring collar wrapped around crossbeam
    g.box(hangX - 1, beamY - 3, cz - 4, hangX + 1, beamY + 5, cz + 4, P.iron, 'iron');
    drawConnectedChain(g, [hangX, beamY - 3, cz], [hangX, gongCy + gongR - 2, cz], 0, P.iron, 'iron');
    g.box(hangX - 1, gongCy + gongR - 3, cz - 2, hangX + 1, gongCy + gongR - 1, cz + 2, P.brass, 'brass');
  }

  // Beaten hammered-iron raid gong (thick flanged rim, concentric ripples, raised brass boss, red war sigil)
  for (let dy = -Math.ceil(gongR); dy <= Math.ceil(gongR); dy += 1) {
    for (let dx = -Math.ceil(gongR); dx <= Math.ceil(gongR); dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > gongR + 0.2) continue;
      const gx = gongCx + dx;
      const gy = gongCy + dy;
      const isOuterRim = d >= gongR - 2.3;
      const isRivetRing = d >= gongR - 4.4 && d <= gongR - 3.3;
      const isBoss = d <= 4.8;
      const isMidRipple = d >= 8.2 && d <= 9.6;
      // Painted crimson fang chevron war-sigil on front face (+Z)
      const isSigil = !isBoss && !isOuterRim && d > 5.8 && d < 12.6 && (Math.abs(Math.abs(dx) - Math.max(0, 6 - dy * 0.65)) < 1.35 || (dy < -5 && Math.abs(dx) < 3 && (dx & 1) === 0));
      const zMin = isOuterRim ? cz - 2 : cz - 1;
      const zMax = isBoss ? cz + 3 : (isOuterRim ? cz + 2 : cz + 1);

      for (let z = zMin; z <= zMax; z += 1) {
        let cf = hammeredGong;
        let mk = 'iron';
        if (isBoss) {
          cf = d < 3.0 ? P.brass : P.bronze;
          mk = 'brass';
        } else if (isRivetRing && ((Math.round(Math.atan2(dy, dx) * 2.5) & 1) === 0) && z >= cz) {
          cf = P.brass;
          mk = 'brass';
        } else if (isOuterRim) {
          cf = darkIron;
          mk = 'forged_metal';
        } else if (isMidRipple) {
          cf = P.ironRust;
          mk = 'iron';
        } else if (isSigil && z === zMax) {
          cf = crimsonPaint;
          mk = 'glaze';
        }
        g.set(gx, gy, z, cf(gx, gy, z), mk);
      }
      // Back boss relief
      if (isBoss && d <= 3.6) {
        g.set(gx, gy, cz - 2, P.bronze(gx, gy, cz - 2), 'brass');
      }
    }
  }

  // Right-side timber alarm-horn cradle holding a giant curved bone war-horn
  const crX = rightX + 12;
  drawBeam(g, [crX - 5, 0, cz - 8], [crX - 5, 34, cz - 4], 1.5, 1.3, P.barkDark, 'timber');
  drawBeam(g, [crX - 5, 0, cz + 8], [crX - 5, 34, cz + 4], 1.5, 1.3, P.barkDark, 'timber');
  drawBeam(g, [crX + 6, 0, cz - 8], [crX + 6, 26, cz - 4], 1.5, 1.3, P.barkXY, 'timber');
  drawBeam(g, [crX + 6, 0, cz + 8], [crX + 6, 26, cz + 4], 1.5, 1.3, P.barkXY, 'timber');
  // Cross stretchers tying cradle legs together and into right gantry mid-stretcher at y = 26
  g.box(crX - 6, 16, cz - 7, crX + 7, 19, cz - 5, P.barkDark, 'timber');
  g.box(crX - 6, 16, cz + 5, crX + 7, 19, cz + 7, P.barkDark, 'timber');
  g.box(crX - 6, 16, cz - 6, crX - 4, 19, cz + 6, P.barkDark, 'timber');
  g.box(crX + 5, 16, cz - 6, crX + 7, 19, cz + 6, P.barkDark, 'timber');
  drawBeam(g, [rightX, 27, cz - 10], [crX - 5, 27, cz - 5], 1.4, 1.3, P.barkDark, 'timber');
  drawBeam(g, [rightX, 27, cz + 10], [crX - 5, 27, cz + 5], 1.4, 1.3, P.barkDark, 'timber');
  // U-saddle forks holding horn securely
  g.box(crX - 6, 32, cz - 5, crX - 4, 35, cz + 5, P.barkXY, 'timber');
  g.box(crX + 5, 24, cz - 5, crX + 7, 27, cz + 5, P.barkXY, 'timber');
  drawConnectedLashing(g, crX - 5, 31, cz, 2.2, 2, P.rope, 'thatch', 0.4);

  // Giant sweeping curved bone war alarm-horn resting in the cradle
  const hornPts = [
    [crX - 11, 41, cz - 2, 1.2],
    [crX - 5, 36, cz, 1.8],
    [crX + 2, 29, cz + 2, 2.6],
    [crX + 8, 30, cz + 4, 3.6],
    [crX + 12, 37, cz + 6, 4.9],
  ];
  drawBoneCurve(g, hornPts, P.bone, P.tuskIvory, 'plaster');
  // Brass mouthpiece collar & iron horn-bell reinforcement bands
  g.ellipsoid(crX - 11, 41, cz - 2, 1.7, 1.7, 1.7, P.brass, 'brass');
  drawConnectedLashing(g, crX + 2, 29, cz + 2, 3.1, 2, P.rope, 'thatch', 0.5);
  // Dark hollow bell mouth recess facing outward-upward
  g.ellipsoid(crX + 13, 38, cz + 6, 2.9, 2.4, 2.8, darkIron, 'iron');
  drawConnectedRing(g, crX + 12, 37, cz + 6, 4.8, P.brass, 'brass', 0.55);

  // Front-left angled bracket holding bone-haft skull mallet (securely seated on notched bracket!)
  const malX = leftX - 2;
  drawBeam(g, [leftX, 18, cz + 4], [malX, 20, cz + 14], 1.4, 1.2, P.iron, 'iron');
  g.box(malX - 2, 20, cz + 12, malX + 2, 23, cz + 16, P.barkDark, 'timber');
  // Mallet haft leaning diagonally down to ground stone pad
  drawBeam(g, [malX, 1, cz + 15], [malX + 5, 34, cz + 11], 1.2, 1.1, P.boneAged, 'plaster');
  drawConnectedLashing(g, malX + 3, 21, cz + 13, 1.9, 2, P.rope, 'thatch', 0.35);
  // Oversized skull hammer head bound horizontally at top of haft
  drawCampSkull(g, malX + 6, 35, cz + 11, 1.15, P.bone, { warPaintHex: 0x992420 });
  drawConnectedLashing(g, malX + 5, 33, cz + 11, 2.6, 2, P.rope, 'thatch', 0.5);

  return finishCampProp(id, g, ctx);
}

/**
 * 3. `mprop_kobold_tallow_candle_minecart` (~1.9m x 1.2m x 1.4m)
 * Flanged iron-wheeled timber minecart sitting on a short sleeper rail track,
 * overflowing with glowing quartz crystals, bound blasting-powder keg with fuse,
 * side pickaxe, and 3 dripping tallow candles on front iron bracket.
 */
export function buildKoboldTallowCandleMinecart(ctx = {}) {
  const id = 'mprop_kobold_tallow_candle_minecart';
  const VS = 0.02;
  const g = makeLairGrid(100, 76, 66, VS, [
    'timber', 'endgrain', 'iron', 'forged_metal', 'brass',
    'stone', 'soil', 'plaster', 'emissive_rune', 'thatch', 'glaze',
  ]);
  const P = makePalettes();
  const waxCream = paint('plaster', 0xdfd3b4, { plane: 'xy', variance: 0.08 });
  const kegWood = paint('timber', 0x5c3720, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.10 });
  const kegHazard = paint('glaze', 0xa22820, { variance: 0.08 });
  const oreCopper = paint('metal', 0x9b5a34, { variance: 0.11 });
  const quartzAmber = (x, y, z) => {
    const t = Math.max(0, Math.min(1, (y - 42) / 26));
    const facet = Math.sin(x * 0.8 + z * 0.6) > 0.1 ? 0.12 : -0.06;
    return mixHex(0xd97d18, 0xfff0a6, Math.max(0, Math.min(1, t * 0.85 + facet)));
  };
  const quartzCyan = (x, y, z) => {
    const t = Math.max(0, Math.min(1, (y - 42) / 26));
    const facet = Math.sin(x * 0.7 - z * 0.7) > 0.1 ? 0.12 : -0.06;
    return mixHex(0x1da8c9, 0xd4fcff, Math.max(0, Math.min(1, t * 0.88 + facet)));
  };
  const candleFlame = (x, y, z) => ((x + z) & 1) === 0 ? 0xffae34 : 0xffec8e;

  const cx = 50;
  const cz = 33;

  // Compact canyon gravel & soil trackbed (y = 0..1)
  drawGroundPad(g, cx, cz, 45, 25, 1, P.soilDark, 'soil', {
    edgeColorFn: P.terracottaXY,
    edgeMatKey: 'stone',
    pebbleColorFn: P.stoneXY,
    seed: 53,
  });

  // 5 rough oak rail sleepers grounded directly at y = 0..2
  for (const sx of [cx - 38, cx - 19, cx, cx + 19, cx + 38]) {
    g.box(sx - 3, 0, cz - 23, sx + 3, 2, cz + 23, P.barkDark, 'timber');
    g.box(sx - 3, 0, cz - 23, sx + 3, 2, cz - 23, P.endgrain, 'endgrain');
    g.box(sx - 3, 0, cz + 23, sx + 3, 2, cz + 23, P.endgrain, 'endgrain');
  }
  // Twin flanged steel rails spanning sleepers (y = 3..5)
  const railZ0 = cz - 17;
  const railZ1 = cz + 17;
  for (const rz of [railZ0, railZ1]) {
    g.box(cx - 44, 3, rz - 1, cx + 44, 5, rz + 1, P.steel, 'forged_metal');
    g.box(cx - 44, 3, rz - 2, cx + 44, 3, rz + 2, P.iron, 'iron');
    // Track spikes bolted into sleepers
    for (const sx of [cx - 38, cx - 19, cx, cx + 19, cx + 38]) {
      g.set(sx, 3, rz - 2, 0x33363c, 'iron');
      g.set(sx, 3, rz + 2, 0x33363c, 'iron');
    }
  }

  // 4 flanged cast-iron wheels resting directly on rail top (y = 6..19)
  const wheelR = 6.6;
  const wheelCy = 12;
  for (const wx of [cx - 19, cx + 19]) {
    // Solid steel axle spanning both wheels beneath chassis
    g.box(wx - 2, wheelCy - 2, railZ0 - 1, wx + 2, wheelCy + 2, railZ1 + 1, P.iron, 'iron');
    for (const wz of [railZ0, railZ1]) {
      const flangeZ = wz < cz ? wz + 2 : wz - 2;
      for (let dy = -Math.ceil(wheelR + 1); dy <= Math.ceil(wheelR + 1); dy += 1) {
        for (let dx = -Math.ceil(wheelR + 1); dx <= Math.ceil(wheelR + 1); dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d <= wheelR + 0.15) {
            const isRim = d >= wheelR - 1.6;
            const isHub = d <= 2.3;
            const isSpoke = Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1;
            if (isRim || isHub || isSpoke) {
              g.set(wx + dx, wheelCy + dy, wz - 1, isHub ? P.brass(dx, dy, wz) : P.iron(dx, dy, wz), isHub ? 'brass' : 'iron');
              g.set(wx + dx, wheelCy + dy, wz, isHub ? P.brass(dx, dy, wz) : P.ironRust(dx, dy, wz), isHub ? 'brass' : 'iron');
              g.set(wx + dx, wheelCy + dy, wz + 1, isHub ? P.brass(dx, dy, wz) : P.iron(dx, dy, wz), isHub ? 'brass' : 'iron');
            }
          }
          // Inner wheel flange catching rail side
          if (d <= wheelR + 1.0 && d >= wheelR - 1.1) {
            g.set(wx + dx, wheelCy + dy, flangeZ, P.steel(dx, dy, flangeZ), 'forged_metal');
          }
        }
      }
    }
  }

  // Heavy oak undercarriage frame resting solidly on axle bearings (y = 14..18)
  g.box(cx - 32, 14, cz - 19, cx + 32, 18, cz + 19, P.barkDark, 'timber');
  // Front & rear forged bumpers
  g.box(cx - 36, 15, cz - 12, cx - 32, 18, cz + 12, P.iron, 'iron');
  g.box(cx + 32, 15, cz - 12, cx + 36, 18, cz + 12, P.iron, 'iron');

  // Trapezoidal flared timber minecart hopper (y = 19..44)
  const hBot = 19;
  const hTop = 44;
  for (let y = hBot; y <= hTop; y += 1) {
    const t = (y - hBot) / (hTop - hBot);
    const halfX = Math.round(28 + t * 8);
    const halfZ = Math.round(18 + t * 6);
    const isHoopBand = y === hBot + 1 || y === hBot + 12 || y === hTop;
    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      for (let x = cx - halfX; x <= cx + halfX; x += 1) {
        const isWall = Math.abs(x - cx) >= halfX - 2 || Math.abs(z - cz) >= halfZ - 2 || y <= hBot + 2;
        if (!isWall) continue;
        const isCorner = Math.abs(x - cx) >= halfX - 3 && Math.abs(z - cz) >= halfZ - 3;
        if (isCorner || (isHoopBand && (Math.abs(x - cx) >= halfX - 1 || Math.abs(z - cz) >= halfZ - 1))) {
          const isBolt = isCorner && (y % 6 === 1);
          g.set(x, y, z, isBolt ? P.brass(x, y, z) : P.iron(x, y, z), isBolt ? 'brass' : 'iron');
        } else {
          const isEnd = Math.abs(x - cx) > halfX - 3;
          g.set(x, y, z, isEnd ? P.plankXY(x, y, z) : P.barkXY(x, y, z), 'timber');
        }
      }
    }
  }
  // Crooked Kobold patch board nailed on front-facing side (+Z)
  g.box(cx - 10, 26, cz + 22, cx + 6, 33, cz + 24, P.plankXZ, 'timber');
  g.set(cx - 9, 27, cz + 24, 0xb88f44, 'brass');
  g.set(cx + 5, 32, cz + 24, 0xb88f44, 'brass');

  // Front iron push handle bar (left side -X) & rear tipping latch lever (+X)
  drawBeam(g, [cx - 35, 38, cz - 14], [cx - 42, 39, cz - 14], 1.1, 1.0, P.iron, 'iron');
  drawBeam(g, [cx - 35, 38, cz + 14], [cx - 42, 39, cz + 14], 1.1, 1.0, P.iron, 'iron');
  drawBeam(g, [cx - 42, 39, cz - 14], [cx - 42, 39, cz + 14], 1.2, 1.2, P.plankXY, 'timber');

  // Solid ore rubble matrix mound filling cart interior up to y = 41..47
  for (let z = cz - 20; z <= cz + 20; z += 1) {
    for (let x = cx - 31; x <= cx + 31; x += 1) {
      const nx = (x - cx) / 31;
      const nz = (z - cz) / 20;
      const d = Math.hypot(nx, nz);
      if (d <= 0.96) {
        const mh = Math.round(40 + (1 - d * d) * 8 + Math.sin(x * 0.25) * 1.5);
        for (let y = 21; y <= mh; y += 1) {
          const isCopper = hash3(x, y, z, 61) > 0.87 && y >= 41;
          g.set(x, y, z, isCopper ? oreCopper(x, y, z) : P.stoneDark(x, y, z), isCopper ? 'brass' : 'stone');
        }
      }
    }
  }

  // Overflowing glowing faceted quartz crystal shards jutting upward dramatically!
  const crystals = [
    [[cx - 14, 42, cz - 5], [cx - 21, 64, cz - 9], 3.8, 1.0, quartzAmber],
    [[cx - 4, 44, cz + 4], [cx - 7, 68, cz + 7], 4.2, 0.9, quartzCyan],
    [[cx - 9, 43, cz + 11], [cx - 13, 57, cz + 16], 2.9, 0.7, quartzAmber],
    [[cx + 3, 44, cz - 8], [cx + 6, 61, cz - 12], 3.4, 0.8, quartzCyan],
    [[cx - 21, 42, cz + 5], [cx - 27, 56, cz + 9], 2.8, 0.65, quartzCyan],
  ];
  for (const [p0, p1, r0, r1, cf] of crystals) {
    drawBeam(g, p0, p1, r0, r1, cf, 'emissive_rune');
    // Sharp pyramidal crystal tip cap
    g.set(p1[0], p1[1] + 1, p1[2], 0xffffff, 'emissive_rune');
    g.set(p1[0], p1[1] + 2, p1[2], cf(p1[0], p1[1] + 2, p1[2]), 'emissive_rune');
  }

  // Bound blasting-powder keg wedged firmly inside rear-right corner (+X)
  const kegX = cx + 19;
  const kegZ = cz + 2;
  drawBarrel(g, kegX, 34, kegZ, 24, 9.2, kegWood, P.iron);
  // Crimson hazard band painted around keg waist
  drawConnectedRing(g, kegX, 46, kegZ, 10.6, kegHazard, 'glaze', 0.85);
  drawConnectedRing(g, kegX, 47, kegZ, 10.6, kegHazard, 'glaze', 0.65);
  // 6-connected rope lashings strapping keg to cart rim
  strand(g, [[kegX - 10, 44, kegZ], [kegX - 9, 51, kegZ - 8], [kegX, 51, kegZ - 11], [kegX + 10, 44, cz - 21]], P.rope, 0.6, 'thatch');
  strand(g, [[kegX - 10, 44, kegZ], [kegX - 9, 51, kegZ + 8], [kegX, 51, kegZ + 11], [kegX + 10, 44, cz + 21]], P.rope, 0.6, 'thatch');
  // Curling braided fuse + tiny live spark tip
  strand(g, [[kegX, 57, kegZ], [kegX + 2, 62, kegZ + 2], [kegX + 6, 65, kegZ + 1], [kegX + 9, 63, kegZ - 1]], P.rope, 0, 'thatch');
  g.set(kegX + 9, 64, kegZ - 1, 0xffaa30, 'emissive_rune');
  g.set(kegX + 10, 64, kegZ - 1, 0xffe880, 'emissive_rune');

  // Front iron candle-bracket rack bolted along the front (+Z) prow holding 3 dripping tallow candles
  const brZ = cz + 26;
  const brY = 39;
  for (const bx of [cx - 18, cx, cx + 18]) {
    // Forged bracket strut connecting solidly to hopper front wall
    drawBeam(g, [bx, brY - 2, cz + 22], [bx, brY - 2, brZ + 2], 1.1, 1.0, P.iron, 'iron');
    // Iron saucer cup
    drawCap(g, bx, brY - 1, brZ + 2, 3.0, P.iron, 'iron');
    drawConnectedRing(g, bx, brY, brZ + 2, 3.1, P.brass, 'brass', 0);
    // Uneven fat tallow candles
    const ch = bx === cx ? 13 : (bx < cx ? 9 : 11);
    for (let dy = 0; dy <= ch; dy += 1) {
      g.ellipsoid(bx, brY + dy, brZ + 2, 1.7, 0.7, 1.7, waxCream, 'plaster');
    }
    // Dripping melted wax stalactites running over saucer lip
    strand(g, [[bx - 2, brY + ch - 2, brZ + 3], [bx - 2, brY - 2, brZ + 4], [bx - 2, brY - 6, brZ + 4]], waxCream, 0, 'plaster');
    strand(g, [[bx + 1, brY + ch - 4, brZ + 4], [bx + 1, brY - 3, brZ + 4]], waxCream, 0, 'plaster');
    // Tiny dark wick + golden flame teardrop seated cleanly on candle top
    g.set(bx, brY + ch + 1, brZ + 2, 0x241d1c, 'stone');
    g.ellipsoid(bx, brY + ch + 3, brZ + 2, 1.0, 1.8, 1.0, candleFlame, 'emissive_rune');
    g.set(bx, brY + ch + 5, brZ + 2, 0xfff4b8, 'emissive_rune');
  }
  // Horizontal iron rack tie linking the three candle cups
  drawBeam(g, [cx - 18, brY - 2, brZ + 2], [cx + 18, brY - 2, brZ + 2], 0.85, 0.85, P.iron, 'iron');

  // Miner's iron pickaxe hooked along side rim (-Z rear face for crisp 360-degree storytelling)
  const pkZ = cz - 24;
  drawBeam(g, [cx + 4, 24, pkZ], [cx - 14, 46, pkZ - 1], 1.1, 1.0, P.plankXY, 'timber');
  g.box(cx - 2, 34, pkZ - 2, cx + 1, 37, cz - 21, P.iron, 'iron'); // mounting hook clip
  // Curved forged iron twin-prong pick head
  drawBeam(g, [cx - 14, 46, pkZ - 1], [cx - 22, 41, pkZ - 1], 1.3, 0.55, P.steel, 'forged_metal', { bendY: 2.0 });
  drawBeam(g, [cx - 14, 46, pkZ - 1], [cx - 6, 51, pkZ - 1], 1.3, 0.65, P.steel, 'forged_metal', { bendY: 2.0 });

  return finishCampProp(id, g, ctx);
}

/**
 * 4. `mprop_boarfolk_hide_war_drum` (~1.6m x 1.6m x 1.5m)
 * Hollowed heavy-oak & taut boar-hide war drum with painted clan sigil,
 * 6-connected zig-zag rope lacing, 4 curved ivory boar tusks lashed on braced
 * cradle legs, and a pair of bone drum-beaters (one on head, one in side loop).
 */
export function buildBoarfolkHideWarDrum(ctx = {}) {
  const id = 'mprop_boarfolk_hide_war_drum';
  const VS = 0.025;
  const g = makeLairGrid(68, 66, 68, VS, [
    'timber', 'endgrain', 'stone', 'soil', 'fur', 'plaster',
    'thatch', 'iron', 'brass', 'fabric', 'glaze',
  ]);
  const P = makePalettes();
  const drumHide = paint('fur', 0xab8860, { variance: 0.11 });
  const drumHideWorn = paint('fur', 0x8a6946, { variance: 0.10 });
  const boarBristle = paint('fur', 0x3b2c23, { variance: 0.12 });
  const sigilRed = paint('glaze', 0x992622, { variance: 0.08 });
  const sigilDark = paint('glaze', 0x261d1c, { variance: 0.08 });
  const oakStave = paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.11 });

  const cx = 34;
  const cz = 34;

  // Compact mud & crushed-stone ground apron (y = 0..1)
  drawGroundPad(g, cx, cz, 29, 29, 1, P.mud, 'soil', {
    edgeColorFn: P.soilDark,
    pebbleColorFn: P.stoneDark,
    seed: 29,
  });

  // 4 heavy splayed braced oak cradle legs resting on stone anchor blocks (y = 0..32)
  const legAngles = [0.78, 2.35, 3.92, 5.49];
  const footR = 23;
  const topR = 16.5;
  for (let i = 0; i < 4; i += 1) {
    const a = legAngles[i];
    const fx = Math.round(cx + Math.cos(a) * footR);
    const fz = Math.round(cz + Math.sin(a) * footR);
    const tx = Math.round(cx + Math.cos(a) * topR);
    const tz = Math.round(cz + Math.sin(a) * topR);
    drawRockMound(g, fx, 1, fz, 3.8, 2.6, 3.8, P.stoneDark, { seed: 19 + i * 7 });
    drawBeam(g, [fx, 0, fz], [tx, 30, tz], 2.4, 1.9, P.barkDark, 'timber');
    drawCap(g, tx, 31, tz, 1.7, P.endgrain, 'endgrain');
    // Iron cradle bracket cup clasping drum lower rim
    drawBeam(g, [tx, 29, tz], [Math.round(cx + Math.cos(a) * 18), 36, Math.round(cz + Math.sin(a) * 18)], 1.2, 1.0, P.iron, 'iron');
    // Cross-brace tie to next leg
    const na = legAngles[(i + 1) % 4];
    const mx0 = Math.round(cx + Math.cos(a) * 20);
    const mz0 = Math.round(cz + Math.sin(a) * 20);
    const mx1 = Math.round(cx + Math.cos(na) * 20);
    const mz1 = Math.round(cz + Math.sin(na) * 20);
    drawBeam(g, [mx0, 14, mz0], [mx1, 14, mz1], 1.4, 1.4, P.barkXY, 'timber');
    drawConnectedLashing(g, mx0, 14, mz0, 2.8, 2, P.rope, 'thatch', 0.45);
  }
  // Crossed X-braces under drum belly for unshakeable heavy silhouette
  drawBeam(g, [cx - 15, 14, cz - 15], [cx + 15, 14, cz + 15], 1.5, 1.5, P.barkDark, 'timber');
  drawBeam(g, [cx + 15, 14, cz - 15], [cx - 15, 14, cz + 15], 1.5, 1.5, P.barkDark, 'timber');
  drawConnectedLashing(g, cx, 14, cz, 3.0, 2, P.rope, 'thatch', 0.5);

  // Heavy iron drum-saddle support ring seated atop cradle legs
  drawConnectedRing(g, cx, 26, cz, 16.5, P.iron, 'iron', 1.1);

  // Hollowed barrel oak war-drum shell (y = 22..50, generous 0.9m diameter)
  const dBot = 22;
  const dTop = 50;
  const dH = dTop - dBot;
  const drumR = (t) => 15.2 + Math.sin(t * Math.PI) * 3.6;

  for (let dy = 0; dy <= dH; dy += 1) {
    const t = dy / dH;
    const r = drumR(t);
    const y = dBot + dy;
    const isIronBand = dy === 3 || dy === dH - 4;
    const isHideLip = dy >= dH - 3;
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (dy === 0 || dy === 1) {
          // Thick bottom carved rim ring (solid floor inside bottom lip)
          if (d <= r && d >= r - 3.5) g.set(cx + dx, y, cz + dz, oakStave(cx + dx, y, cz + dz), 'timber');
        } else if (d <= r + 0.15 && d >= r - 2.3) {
          if (isHideLip) {
            const isBristle = dy === dH - 3 && hash2(cx + dx, cz + dz, y) > 0.52;
            g.set(cx + dx, y, cz + dz, isBristle ? boarBristle(dx, y, dz) : drumHide(dx, y, dz), 'fur');
          } else if (isIronBand) {
            const isStud = Math.abs(Math.sin(Math.atan2(dz, dx) * 8)) > 0.92;
            g.set(cx + dx, y, cz + dz, isStud ? P.brass(dx, y, dz) : P.iron(dx, y, dz), isStud ? 'brass' : 'iron');
          } else {
            // Vertical barrel staves with dark seam lines
            const ang = Math.atan2(dz, dx);
            const isSeam = Math.abs(Math.sin(ang * 10)) < 0.09;
            g.set(cx + dx, y, cz + dz, isSeam ? P.barkDark(dx, y, dz) : oakStave(cx + dx, y, cz + dz), 'timber');
          }
        }
      }
    }
  }

  // Stretched taut boar-hide drumhead spanning full mouth (y = dTop..dTop+1) with painted boar-fang war sigil!
  const topRDrum = drumR(1);
  for (let dz = -Math.ceil(topRDrum); dz <= Math.ceil(topRDrum); dz += 1) {
    for (let dx = -Math.ceil(topRDrum); dx <= Math.ceil(topRDrum); dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= topRDrum - 0.1) {
        const isWorn = d < 6.2;
        const isOuterTrim = d >= topRDrum - 2.2;
        // Bold boar-head tusk war sigil painted across drumhead center
        const isTusk = (dz > 1 && dz < 9 && Math.abs(Math.abs(dx) - (6 + (dz - 1) * 0.45)) < 1.35);
        const isCross = (d >= 8.2 && d <= 11.4 && (Math.abs(dx) < 1.2 || Math.abs(dz) < 1.2));
        const isRing = d >= 7.0 && d <= 8.2;
        let cf = isWorn ? drumHideWorn : drumHide;
        let mk = 'fur';
        if (isOuterTrim) {
          cf = boarBristle;
          mk = 'fur';
        } else if (isTusk) {
          cf = P.bone;
          mk = 'plaster';
        } else if (isRing || isCross) {
          cf = sigilRed;
          mk = 'glaze';
        } else if (d < 2.2 && Math.abs(dx) < 2) {
          cf = sigilDark;
          mk = 'glaze';
        }
        g.set(cx + dx, dTop, cz + dz, cf(cx + dx, dTop, cz + dz), mk);
        g.set(cx + dx, dTop - 1, cz + dz, drumHide(cx + dx, dTop - 1, cz + dz), 'fur');
      }
    }
  }

  // 6-connected zig-zag rope tension lacing weaving around upper/lower cleats on drum wall
  const laceCount = 12;
  for (let i = 0; i < laceCount; i += 1) {
    const a0 = (i / laceCount) * Math.PI * 2;
    const a1 = ((i + 0.5) / laceCount) * Math.PI * 2;
    const a2 = ((i + 1) / laceCount) * Math.PI * 2;
    const pTopA = [Math.round(cx + Math.cos(a0) * 16.5), dTop - 2, Math.round(cz + Math.sin(a0) * 16.5)];
    const pBotM = [Math.round(cx + Math.cos(a1) * 17.8), dBot + 5, Math.round(cz + Math.sin(a1) * 17.8)];
    const pTopB = [Math.round(cx + Math.cos(a2) * 16.5), dTop - 2, Math.round(cz + Math.sin(a2) * 16.5)];
    // Timber tension cleat peg at bottom rim
    g.set(Math.round(cx + Math.cos(a1) * 18.6), dBot + 5, Math.round(cz + Math.sin(a1) * 18.6), P.endgrain(i, 5, 0), 'endgrain');
    strand(g, [pTopA, pBotM, pTopB], P.rope, 0, 'thatch');
  }

  // 4 colossal curved ivory boar tusks lashed radially at the leg mounts curving boldly upward!
  for (let i = 0; i < 4; i += 1) {
    const a = legAngles[i];
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    const pts = [
      [cx + ux * 16.5, 25, cz + uz * 16.5, 2.2],
      [cx + ux * 22.5, 30, cz + uz * 22.5, 1.9],
      [cx + ux * 26.2, 40, cz + uz * 26.2, 1.4],
      [cx + ux * 24.5, 51, cz + uz * 24.5, 1.0],
      [cx + ux * 20.8, 59, cz + uz * 20.8, 0.55],
    ];
    drawBoneCurve(g, pts, P.boneAged, P.tuskIvory, 'plaster');
    drawConnectedLashing(g, Math.round(cx + ux * 18.5), 27, Math.round(cz + uz * 18.5), 2.5, 2, P.rope, 'thatch', 0.45);
  }

  // Two draped clan cloth war strips hanging down on opposite faces (+X and -X)
  for (const sx of [-1, 1]) {
    const fx = cx + sx * 19;
    for (let dy = 0; dy <= 16; dy += 1) {
      const w = dy > 12 ? 1 : 2;
      const ox = sx * Math.round(Math.sin(dy * 0.35) * 0.6);
      for (let dz = -w; dz <= w; dz += 1) {
        if (dy > 13 && dz === 0) continue;
        const col = Math.abs(dz) === 2 ? P.clothOchre : P.clothRed;
        if (dy > 0) {
          strand(g, [[fx, dTop - 4 - (dy - 1), cz + dz], [fx + ox, dTop - 4 - dy, cz + dz]], col, 0, 'fabric');
        } else {
          g.set(fx, dTop - 4, cz + dz, P.brass(fx, dTop - 4, cz + dz), 'brass');
        }
      }
    }
  }

  // Pair of bone drum-beaters:
  // Beater 1 resting diagonally across top taut drumhead
  drawBeam(g, [cx - 9, dTop + 1, cz + 6], [cx + 8, dTop + 1, cz - 7], 0.85, 0.85, P.bone, 'plaster');
  g.ellipsoid(cx + 9, dTop + 2, cz - 8, 2.3, 2.1, 2.3, P.hideOchre, 'fur');
  drawConnectedLashing(g, cx - 7, dTop + 1, cz + 5, 1.3, 1, P.rope, 'thatch', 0.25);

  // Beater 2 resting upright inside a forged iron cradle loop beside the front-right rim (clear of tusks!)
  const beaterAngle = legAngles[0] + 0.42;
  const bUx = Math.cos(beaterAngle);
  const bUz = Math.sin(beaterAngle);
  const brX = Math.round(cx + bUx * 18.8);
  const brZ = Math.round(cz + bUz * 18.8);
  drawBeam(g, [Math.round(cx + bUx * 15.5), 29, Math.round(cz + bUz * 15.5)], [brX, 29, brZ], 1.1, 1.0, P.iron, 'iron');
  drawConnectedRing(g, brX, 29, brZ, 2.0, P.iron, 'iron', 0.4);
  drawBeam(g, [brX, 28, brZ], [brX + Math.round(bUx * 3), 56, brZ + Math.round(bUz * 3)], 0.9, 0.9, P.boneAged, 'plaster');
  g.ellipsoid(brX + Math.round(bUx * 3), 57, brZ + Math.round(bUz * 3), 2.4, 2.2, 2.4, P.hideDark, 'fur');
  drawConnectedLashing(g, brX, 30, brZ, 1.5, 1, P.rope, 'thatch', 0.3);

  return finishCampProp(id, g, ctx);
}

export const CAMP_PROPS_A_BUILDERS = Object.freeze({
  mprop_goblin_roast_spit_cauldron: buildGoblinRoastSpitCauldron,
  mprop_orc_war_horn_gong_stand: buildOrcWarHornGongStand,
  mprop_kobold_tallow_candle_minecart: buildKoboldTallowCandleMinecart,
  mprop_boarfolk_hide_war_drum: buildBoarfolkHideWarDrum,
});
