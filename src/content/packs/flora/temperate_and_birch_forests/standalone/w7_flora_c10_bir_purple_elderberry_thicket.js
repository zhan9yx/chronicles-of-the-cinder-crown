/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_purple_elderberry_thicket.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1) - Wave 25C1 Track A Rework:
 * c10_bir_purple_elderberry_thicket (Purple Elderberry Thicket).
 * Cross-engine compliant: zero three imports, semantic materials, pure-data sidecars,
 * zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_purple_elderberry_thicket';

export const spec = Object.freeze({
  id: entryId,
  name: 'Purple Elderberry Thicket',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'shrub_hedge',
  voxelSizeMeters: 0.03,
  tags: Object.freeze(['flora', 'opt1', 'shrub_hedge']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.04, 1.86, 2.04]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.04, 1.86, 2.04]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.06,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 794,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.max(0, Math.round(y));
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.w || iy < 0 || iy >= g.h || iz < 0 || iz >= g.d) return;
  g.set(ix, iy, iz, typeof color === 'function' ? color(ix, iy, iz) : color, mat);
}

function drawPointedLeaflet(g, x0, y0, z0, yaw, pitch, len, halfW, colMain, colEdge) {
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const dirX = Math.cos(yaw) * cosP;
  const dirY = sinP;
  const dirZ = Math.sin(yaw) * cosP;
  const sideX = -Math.sin(yaw);
  const sideZ = Math.cos(yaw);

  const steps = Math.max(5, Math.ceil(len * 1.8));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Serrated/pointed elderberry leaflet taper
    const serration = i > 0 && i < steps && i % 2 === 1 ? 0.35 : 0;
    const w = halfW * Math.sin(Math.pow(t, 0.72) * Math.PI) + serration;
    const wInt = Math.max(0, Math.round(w));
    const px = x0 + dirX * len * t;
    const py = y0 + dirY * len * t - 0.5 * t * t;
    const pz = z0 + dirZ * len * t;
    for (let k = -wInt; k <= wInt; k++) {
      const col = Math.abs(k) === wInt && wInt > 0 ? colEdge : colMain;
      setSafe(g, px + sideX * k * 0.75, py, pz + sideZ * k * 0.75, col, 'foliage');
    }
  }
}

function drawElderberrySpray(g, tx, ty, tz, yaw, pitch, size, colors) {
  const dirX = Math.cos(yaw) * Math.cos(pitch);
  const dirY = Math.sin(pitch);
  const dirZ = Math.sin(yaw) * Math.cos(pitch);
  const len = 7.2 * size;
  const endX = tx + dirX * len;
  const endY = ty + dirY * len;
  const endZ = tz + dirZ * len;
  strand(g, [[tx, ty, tz], [endX, endY, endZ]], colors.twig, 0.35, 'timber');

  // 2-3 opposite pairs of pointed serrated green leaflets + terminal leaflet
  const pairs = 3;
  for (let p = 0; p < pairs; p++) {
    const t = 0.28 + (p / pairs) * 0.58;
    const px = tx + dirX * len * t;
    const py = ty + dirY * len * t;
    const pz = tz + dirZ * len * t;
    const lLen = (4.2 - p * 0.4) * size;
    const lW = (1.35 - p * 0.12) * size;
    const colA = p === 2 ? colors.leafSun : p === 1 ? colors.leafMid : colors.leafShade;
    const colB = p === 2 ? colors.leafSun : colors.leafMid;
    drawPointedLeaflet(g, px, py, pz, yaw + 1.05, pitch - 0.18, lLen, lW, colA, colB);
    drawPointedLeaflet(g, px, py, pz, yaw - 1.05, pitch - 0.14, lLen, lW, colA, colB);
  }
  drawPointedLeaflet(g, endX, endY, endZ, yaw, pitch - 0.22, 4.6 * size, 1.35 * size, colors.leafSun, colors.leafMid);
}

function drawBerryCyme(g, ax, ay, az, yaw, dropLen, spreadR, rnd, colors) {
  // Branching burgundy-red drooping umbrella stems (pedicels)
  const pedX = ax + Math.cos(yaw) * 2.2;
  const pedY = ay - dropLen * 0.35;
  const pedZ = az + Math.sin(yaw) * 2.2;
  strand(g, [[ax, ay, az], [pedX, pedY, pedZ]], colors.stemRed, 0.32, 'foliage');

  const spokes = 6;
  for (let s = 0; s < spokes; s++) {
    const sa = (s / spokes) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    const sr = spreadR * (0.55 + rnd() * 0.5);
    const sx = pedX + Math.cos(sa) * sr;
    const sy = pedY - dropLen * (0.45 + rnd() * 0.28);
    const sz = pedZ + Math.sin(sa) * sr;
    strand(g, [[pedX, pedY, pedZ], [sx, sy, sz]], colors.stemRed, 0.25, 'foliage');

    // Tight cluster of glossy dark-purple elderberries at each spoke end
    const berries = 3;
    for (let b = 0; b < berries; b++) {
      const ba = rnd() * Math.PI * 2;
      const bd = b === 0 ? 0 : 0.9 + rnd() * 0.85;
      const bx = sx + Math.cos(ba) * bd;
      const by = sy - rnd() * 1.1;
      const bz = sz + Math.sin(ba) * bd;
      const bCol = b === 0 ? colors.berryDeep : b === 1 ? colors.berryMid : colors.berryHi;
      g.ellipsoid(bx, Math.max(0.5, by), bz, 0.85, 0.85, 0.85, bCol, 'foliage');
    }
  }
  // Central lower berry mass for rich drooping cyme silhouette
  g.ellipsoid(pedX, Math.max(0.5, pedY - dropLen * 0.62), pedZ, 1.35, 1.0, 1.35, colors.berryDeep, 'foliage');
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.03;
  const g = grid(78, 72, 78, VS);

  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 994240794 >>> 0;
  const rnd = () => {
    _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0;
    return _s / 4294967296;
  };

  // Valid paint kinds only: timber, scale, glaze, ashlar
  const barkDark = paint('timber', 0x4a392e);
  const barkMid = paint('timber', 0x624d3f);
  const twigBrown = paint('timber', 0x5d4b37);

  const leafSun = paint('scale', 0x7eb844);
  const leafMid = paint('scale', 0x4d872d);
  const leafShade = paint('scale', 0x2c591b);

  const stemRed = paint('glaze', 0x7a243e);
  const berryDeep = paint('glaze', 0x2d143d);
  const berryMid = paint('glaze', 0x4e2168);
  const berryHi = paint('glaze', 0x733594);

  const soilDark = paint('ashlar', 0x35261a);
  const soilMid = paint('ashlar', 0x493524);
  const mossPatch = paint('scale', 0x436324);

  const colors = {
    twig: twigBrown,
    leafSun,
    leafMid,
    leafShade,
    stemRed,
    berryDeep,
    berryMid,
    berryHi,
  };

  const cx = 39;
  const cz = 39;

  // 1. Clean organic irregular soil and moss base strictly grounded at y=0 (zero negative-Y, zero stray cube)
  for (let z = cz - 22; z <= cz + 22; z++) {
    for (let x = cx - 22; x <= cx + 22; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const edgeR =
        16.0 +
        3.4 * Math.sin(ang * 3 + 0.4) +
        2.4 * Math.cos(ang * 5 - 1.2) +
        1.6 * Math.sin(ang * 2 + 1.8);
      if (dist > edgeR) continue;
      const u = dist / Math.max(1, edgeR);
      const maxH = Math.max(0, Math.round(4.4 * Math.pow(1 - u * u, 1.3)));
      for (let y = 0; y <= maxH; y++) {
        const isTop = y === maxH;
        const mWave = Math.sin(x * 0.29 - z * 0.21);
        if (isTop && u < 0.78 && mWave > 0.2) {
          setSafe(g, x, y, z, mossPatch, 'foliage');
        } else if (y === 0) {
          setSafe(g, x, y, z, soilDark, 'soil');
        } else {
          setSafe(g, x, y, z, (x + z) % 2 === 0 ? soilDark : soilMid, 'soil');
        }
      }
    }
  }

  // 2. Multi-stem arching elderberry woody thicket with forked branches & clean grounded roots
  const rootHubs = [
    { x: cx, z: cz },
    { x: cx - 5.2, z: cz + 3.0 },
    { x: cx + 4.8, z: cz - 3.6 },
  ];

  const caneCount = lod1 ? 6 : 9;
  const canopyNodes = [];

  for (let i = 0; i < caneCount; i++) {
    const hub = rootHubs[i % rootHubs.length];
    const a = (i / caneCount) * Math.PI * 2 + (rnd() - 0.5) * 0.34;
    const isTall = i % 3 === 0;
    const midR = 7 + rnd() * 4.5;
    const tipR = isTall ? 15 + rnd() * 7 : 18 + rnd() * 9;
    const midY = isTall ? 24 + rnd() * 6 : 16 + rnd() * 6;
    const tipY = isTall ? 46 + rnd() * 10 : 32 + rnd() * 12;

    const p0 = [hub.x, 1, hub.z];
    const p1 = [hub.x + Math.cos(a) * (midR * 0.5), midY * 0.55, hub.z + Math.sin(a) * (midR * 0.5)];
    const p2 = [hub.x + Math.cos(a) * midR, midY, hub.z + Math.sin(a) * midR];
    const p3 = [hub.x + Math.cos(a) * tipR, tipY, hub.z + Math.sin(a) * tipR];

    // Grounded flared root collar strictly anchored inside y=0..2
    strand(g, [[hub.x + Math.cos(a) * 3.8, 0, hub.z + Math.sin(a) * 3.8], [hub.x + Math.cos(a) * 1.6, 2.2, hub.z + Math.sin(a) * 1.6]], barkDark, 0.9, 'timber');
    // Main arching woody cane
    strand(g, [p0, p1, p2], barkDark, 1.05, 'timber');
    strand(g, [p2, p3], barkMid, 0.72, 'timber');

    canopyNodes.push({ x: p3[0], y: p3[1], z: p3[2], yaw: a, scale: 0.95 + rnd() * 0.25, berry: true });

    // 2 airy forked side branches per cane
    for (const side of [-1, 1]) {
      const ba = a + side * (0.58 + rnd() * 0.32);
      const bLen = 8.5 + rnd() * 5.5;
      const by = (p2[1] + p3[1]) * 0.5 + (side === 1 ? 3 : -2.5);
      const bx = p2[0] + Math.cos(ba) * bLen;
      const bz = p2[2] + Math.sin(ba) * bLen;
      strand(g, [p2, [bx, by, bz]], barkMid, 0.55, 'timber');
      canopyNodes.push({ x: bx, y: by, z: bz, yaw: ba, scale: 0.8 + rnd() * 0.25, berry: side === 1 || i % 2 === 0 });
    }
  }

  // 3. Airy serrated green compound leaf sprays radiating from branch nodes (no pancake discs)
  for (let ni = 0; ni < canopyNodes.length; ni++) {
    const node = canopyNodes[ni];
    const sprayCount = lod1 ? 3 : 5;
    for (let s = 0; s < sprayCount; s++) {
      const syaw = node.yaw + (s / sprayCount) * Math.PI * 2 + (rnd() - 0.5) * 0.45;
      const spitch = 0.08 + (rnd() - 0.3) * 0.55;
      drawElderberrySpray(g, node.x, node.y, node.z, syaw, spitch, node.scale * (0.85 + rnd() * 0.25), colors);
    }

    // 4. Drooping dark-purple elderberry cymes hanging cleanly from outer branch tips
    if (node.berry && (!lod1 || ni % 2 === 0)) {
      const dropYaw = node.yaw + (rnd() - 0.5) * 0.6;
      const ox = Math.cos(dropYaw) * 2.5;
      const oz = Math.sin(dropYaw) * 2.5;
      drawBerryCyme(g, node.x + ox, node.y - 0.5, node.z + oz, dropYaw, 4.2 + rnd() * 2.2, 3.0 + rnd() * 1.1, rnd, colors);
    }
  }

  return finish(id, g, ctx);
}

export default build;
