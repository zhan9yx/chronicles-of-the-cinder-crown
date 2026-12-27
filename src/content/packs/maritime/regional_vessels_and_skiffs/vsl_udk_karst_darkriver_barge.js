/**
 * @file src/content/packs/maritime/regional_vessels_and_skiffs/vsl_udk_karst_darkriver_barge.js
 * Wave 6C-3 Regional Watercraft 3/4: `vsl_udk_karst_darkriver_barge`
 * (Karst Darkriver Ferry Barge / 盐溶洞暗河铁肋晶灯摆渡驳船)
 *
 * Sculpted at 0.035m micro-voxel precision (~5.8m long x 2.4m beam x 2.3m tall):
 * - Broad subterranean darkriver ferry barge forged from charcoal bog-oak planks,
 *   wrapped in heavy riveted iron hull ribs & grounded iron-shod keel runners.
 * - Undulating pale crystalline salt-rimmed keel & lower chine crust built up
 *   from centuries ferrying across brine karst waters.
 * - Twin wrought-iron bow tow rings mounted on bolted escutcheon plates, stern
 *   ferryman steering sweep & raised platform, plus three wooden passenger benches.
 * - Glowing cyan karst-crystal bow lantern cradled inside a wrought-iron pronged
 *   cage pedestal, echoed by twin low aft crystal marker lamps and salt-sack cargo.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static water.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'vsl_udk_karst_darkriver_barge';

const VS = 0.035;
const DIM_X = 80;
const DIM_Y = 76;
const DIM_Z = 178;
const CX = 40;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'ashlar',
  'sand',
  'fabric',
  'thatch',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '盐溶洞暗河晶灯渡驳',
  nameEn: 'Karst Darkriver Ferry Barge',
  lore: '通行于地下深井盐溶洞暗河的重型摆渡驳船，暗沉炭化沼橡木船身包覆铆钉铁肋，船底龙骨凝结厚重白盐结晶层，船首配双锻铁拖曳环与幽蓝荧光盐晶灯笼。',
  category: 'vessel',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'neutral_clockwork_relic_expedition',
  propulsionRig: 'oar_skiff',
  lengthM: 5.81,
  beamM: 2.42,
  heightM: 2.28,
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze(['deepwell_salt_karst_darkriver']),
  tags: Object.freeze([
    'regional_vessels_and_skiffs',
    'karst',
    'darkriver',
    'ferry_barge',
    'underdark',
    'maritime',
    'watercraft',
    'deepwell_salt_karst_darkriver',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_barge_ferryman_sweep',
    role: 'helm',
    position: Object.freeze({ x: 0, y: 0.72, z: -2.1 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_barge_passenger_bench',
    role: 'crew_deck',
    position: Object.freeze({ x: 0, y: 0.56, z: 0.15 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
]);

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function hash2(a, b, seed = 71) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.9));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.1) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    if (r <= 0.52) {
      if (g.inBounds(cx, cy, cz)) g.set(cx, cy, cz, evalCol(colFn, cx, cy, cz), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  return {
    bogOak: paint('timber', 0x4b403c, { plane: 'zy', plankW: 3, plankLen: 22, variance: 0.10 }),
    bogOakDark: paint('timber', 0x332b2a, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.09 }),
    benchWood: paint('timber', 0x6b5240, { plane: 'xz', grainAxis: 'x', plankW: 3, plankLen: 18, variance: 0.09 }),
    deckWood: paint('timber', 0x4f433d, { plane: 'xz', grainAxis: 'z', plankW: 3, plankLen: 20, variance: 0.09 }),
    endgrain: paint('endgrain', 0x87705e, { variance: 0.09 }),
    iron: paint('metal', 0x444e5c, { variance: 0.08 }),
    forged: paint('metal', 0x20252e, { variance: 0.07 }),
    brass: paint('metal', 0xb68d3a, { variance: 0.07 }),
    saltCrust: paint('ashlar', 0xd0d7de, { plane: 'zy', courseH: 2, blockW: 6, variance: 0.08 }),
    saltRim: paint('ashlar', 0xb3c0cc, { plane: 'zy', courseH: 2, blockW: 5, variance: 0.09 }),
    saltGrain: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xd9e0e6 : 0xbec9d4),
    sack: paint('plaster', 0xb6aa93, { plane: 'xy', variance: 0.08 }),
    rope: paint('thatch', 0x9b8358, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    crystalGlass: (x, y, z) => (((x + y + z) & 1) === 0 ? 0x6cd8eb : 0x4bb6d4),
    crystalGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0x38e2f5 : 0x9cf7ff),
  };
}

/** Broad subterranean ferry barge hull profile. */
function bargeMetrics(z) {
  const zStern = 20;
  const zBow = 166;
  const t = (z - zStern) / (zBow - zStern);
  let halfWidth = 30.5;
  let bottomY = 2;
  let sheerY = 23;
  if (t < 0.16) {
    const u = (0.16 - t) / 0.16;
    halfWidth = 30.5 - u * u * 10.5;
    bottomY = Math.round(2 + u * u * 10);
    sheerY = Math.round(23 + u * 4);
  } else if (t > 0.80) {
    const u = (t - 0.80) / 0.20;
    halfWidth = 30.5 - u * u * 13.0;
    bottomY = Math.round(2 + u * u * 12);
    sheerY = Math.round(23 + u * 6);
  }
  return { t, halfWidth, bottomY, sheerY };
}

/** Build a thick wrought-iron bow tow ring mounted on a bolted plate. */
function buildTowRing(g, px, py, pz, side, pal) {
  // Bolted iron escutcheon plate welded into bow hull wall
  g.box(px, py - 2, pz - 3, px + side * 1, py + 2, pz + 3, pal.forged, 'forged_metal');
  g.set(px + side, py - 1, pz - 2, pal.brass(px, py, pz), 'brass');
  g.set(px + side, py - 1, pz + 2, pal.brass(px, py, pz), 'brass');
  g.set(px + side, py + 1, pz - 2, pal.brass(px, py, pz), 'brass');
  g.set(px + side, py + 1, pz + 2, pal.brass(px, py, pz), 'brass');
  // Thick hanging wrought-iron ring loop (6-connected solid loop for LOD1 survival)
  const ringX = px + side * 3;
  const segs = 16;
  for (let i = 0; i < segs; i += 1) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    drawBeam(
      g,
      [ringX, py - 2 + Math.sin(a0) * 3.6, pz + Math.cos(a0) * 3.6],
      [ringX, py - 2 + Math.sin(a1) * 3.6, pz + Math.cos(a1) * 3.6],
      0.72,
      0.72,
      pal.iron,
      'iron'
    );
  }
  // Staple pin linking ring cleanly into bolted plate
  g.box(px + side, py, pz - 1, ringX, py + 1, pz + 1, pal.forged, 'forged_metal');
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  const zStern = 20;
  const zBow = 166;

  // 1. Grounded twin iron-shod salt-rimmed keel skids (y = 0..2, thick for LOD1)
  for (let z = 36; z <= 142; z += 1) {
    g.box(CX - 22, 0, z, CX - 17, 2, z, pal.forged, 'forged_metal');
    g.box(CX + 17, 0, z, CX + 22, 2, z, pal.forged, 'forged_metal');
    // Pale salt crust creeping onto outer runner edges
    if (hash2(z, 0, 19) > 0.45) {
      g.set(CX - 23, 0, z, pal.saltGrain(CX - 23, 0, z), 'sand');
      g.set(CX - 23, 1, z, pal.saltRim(CX - 23, 1, z), 'ashlar');
    }
    if (hash2(z, 1, 29) > 0.45) {
      g.set(CX + 23, 0, z, pal.saltGrain(CX + 23, 0, z), 'sand');
      g.set(CX + 23, 1, z, pal.saltRim(CX + 23, 1, z), 'ashlar');
    }
  }
  // Center keel bar connecting fore & aft
  g.box(CX - 3, 0, 42, CX + 3, 2, 136, pal.bogOakDark, 'timber');

  // 2. Broad charcoal bog-oak hull with undulating pale salt-rimmed lower strakes
  for (let z = zStern; z <= zBow; z += 1) {
    const { halfWidth, bottomY, sheerY } = bargeMetrics(z);
    const hw = Math.round(halfWidth);

    // Heavy deck/bilge bottom planks
    for (let x = CX - hw; x <= CX + hw; x += 1) {
      g.set(x, bottomY, z, pal.bogOakDark(x, bottomY, z), 'timber');
      g.set(x, bottomY + 1, z, pal.deckWood(x, bottomY + 1, z), 'timber');
    }

    // Thick side walls with heavy pale salt-rim deposit band along lower waterline
    for (let y = bottomY; y <= sheerY; y += 1) {
      const uY = (y - bottomY) / Math.max(1, sheerY - bottomY);
      const sideOff = Math.round(halfWidth + uY * 2.0);
      const saltLine = 8.5 + Math.sin(z * 0.13) * 1.8 + Math.cos(z * 0.05) * 1.1;
      for (const s of [-1, 1]) {
        const px = CX + s * sideOff;
        const innerX = px - s;
        const isSalt = y <= saltLine && (y <= saltLine - 2 || hash2(z, y, 41) > 0.25);
        const isCapRail = y >= sheerY - 1;
        const col = isCapRail
          ? pal.bogOakDark
          : isSalt
            ? (y <= saltLine - 3 ? pal.saltCrust : pal.saltRim)
            : ((y - bottomY) % 4 === 0 ? pal.bogOakDark : pal.bogOak);
        const mat = isCapRail ? 'timber' : isSalt ? 'ashlar' : 'timber';
        if (g.inBounds(px, y, z)) g.set(px, y, z, evalCol(col, px, y, z), mat);
        if (g.inBounds(innerX, y, z)) g.set(innerX, y, z, pal.bogOakDark(innerX, y, z), 'timber');

        // Occasional crystalline salt crust shelf clinging 1 vox proud at the waterline
        if (y <= saltLine - 1 && y >= bottomY + 1 && hash2(z, y, 67) > 0.78) {
          const sx = px + s;
          if (g.inBounds(sx, y, z)) g.set(sx, y, z, pal.saltGrain(sx, y, z), 'sand');
        }
      }
    }

    // Raised stern ferryman helm platform & fore lantern deck
    if (z <= 46) {
      const pHW = Math.round(halfWidth + 0.5) - 1;
      g.box(CX - pHW, 16, z, CX + pHW, 18, z, pal.deckWood, 'timber');
      if (z === 46) g.box(CX - pHW, bottomY + 2, z, CX + pHW, 16, z, pal.bogOakDark, 'timber');
    } else if (z >= 138) {
      const pHW = Math.round(halfWidth + 0.5) - 1;
      g.box(CX - pHW, 18, z, CX + pHW, 20, z, pal.deckWood, 'timber');
      if (z === 138) g.box(CX - pHW, bottomY + 2, z, CX + pHW, 18, z, pal.bogOakDark, 'timber');
    }

    // Heavy iron-banded hull ribs wrapping continuously underneath, up sides, and over gunwales!
    const isRib = (z >= 32 && z <= 152) && ((z - 32) % 20 === 0);
    if (isRib) {
      // Bottom floor rib strap inside hull
      g.box(CX - hw + 1, bottomY + 2, z - 1, CX + hw - 1, bottomY + 3, z + 1, pal.forged, 'forged_metal');
      for (let y = bottomY; y <= sheerY + 1; y += 1) {
        const uY = (y - bottomY) / Math.max(1, sheerY - bottomY);
        const sideOff = Math.round(halfWidth + uY * 2.0) + 1;
        for (const s of [-1, 1]) {
          g.box(CX + s * sideOff, y, z - 1, CX + s * sideOff, y, z + 1, pal.iron, 'iron');
          // Inner rib knee framing
          g.box(CX + s * (sideOff - 3), y, z - 1, CX + s * (sideOff - 2), y, z + 1, pal.forged, 'forged_metal');
          // Brass rivet heads along outer rib band
          if (y % 5 === 0 && y > bottomY + 2 && y < sheerY) {
            g.set(CX + s * (sideOff + 1), y, z, pal.brass(CX, y, z), 'brass');
          }
        }
      }
      // Gunwale iron saddle cap over top of rib
      const topOff = Math.round(halfWidth + 2.0) + 1;
      for (const s of [-1, 1]) {
        g.box(CX + s * (topOff - 3), sheerY + 1, z - 1, CX + s * topOff, sheerY + 2, z + 1, pal.forged, 'forged_metal');
      }
    }
  }

  // Heavy iron-bound flat transom walls capping bow & stern
  for (const [ez, dir] of [[zStern, -1], [zBow, 1]]) {
    const m = bargeMetrics(ez);
    const hw = Math.round(m.halfWidth + 2);
    g.box(CX - hw, m.bottomY, ez, CX + hw, m.sheerY, ez + dir * 2, pal.bogOakDark, 'timber');
    // Iron bumper bands & vertical riveted straps across bow/stern transom
    g.box(CX - hw, m.bottomY + 3, ez + dir * 2, CX + hw, m.bottomY + 5, ez + dir * 2, pal.forged, 'forged_metal');
    g.box(CX - hw, m.sheerY - 2, ez + dir * 2, CX + hw, m.sheerY, ez + dir * 2, pal.iron, 'iron');
    for (const sx of [-12, 0, 12]) {
      if (Math.abs(sx) < hw - 2) {
        g.box(CX + sx - 1, m.bottomY + 2, ez + dir * 2, CX + sx + 1, m.sheerY, ez + dir * 2, pal.forged, 'forged_metal');
        g.set(CX + sx, m.bottomY + 4, ez + dir * 2, pal.brass(CX + sx, m.bottomY + 4, ez), 'brass');
        g.set(CX + sx, Math.round((m.bottomY + m.sheerY) * 0.5), ez + dir * 2, pal.brass(CX + sx, 20, ez), 'brass');
        g.set(CX + sx, m.sheerY - 1, ez + dir * 2, pal.brass(CX + sx, m.sheerY - 1, ez), 'brass');
      }
    }
    // Pale salt rim along lower bow/stern plate
    g.box(CX - hw + 1, m.bottomY, ez + dir * 2, CX + hw - 1, m.bottomY + 2, ez + dir * 2, pal.saltCrust, 'ashlar');
  }

  // 3. Twin wrought-iron tow rings at port & starboard bow cheeks
  const towZ = 152;
  const towM = bargeMetrics(towZ);
  const towOuter = Math.round(towM.halfWidth + 1.8);
  buildTowRing(g, CX - towOuter, 21, towZ, -1, pal);
  buildTowRing(g, CX + towOuter, 21, towZ, 1, pal);

  // Heavy coiled hawser cable resting on stern starboard deck + salt sacks mid-forward
  for (let dy = 0; dy < 4; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 4.6 - dy * 0.3 && d >= 1.5) {
          g.set(CX + 16 + dx, 19 + dy, 34 + dz, pal.rope(CX + 16 + dx, 19 + dy, 34 + dz), 'thatch');
        }
      }
    }
  }
  // Stacked linen salt-cargo sacks tucked forward of bench 3
  for (const [sx, sy, sz, rx, ry, rz] of [
    [CX - 13, 8, 126, 7, 5, 6],
    [CX + 2, 8, 128, 6, 4.5, 5],
    [CX - 6, 15, 127, 6.5, 4, 5],
  ]) {
    g.ellipsoid(sx, sy, sz, rx, ry, rz, pal.sack, 'fabric');
    // Hemp tie cord band around sack waist
    g.box(sx - rx, sy, sz - 1, sx + rx, sy + 1, sz + 1, pal.rope, 'thatch');
  }

  // 4. Three full-width slatted wooden passenger benches with iron knees
  for (const bz of [62, 86, 110]) {
    const { halfWidth } = bargeMetrics(bz);
    const bHW = Math.round(halfWidth) - 4;
    // Two parallel plank bench slats
    g.box(CX - bHW, 13, bz - 5, CX + bHW, 14, bz - 1, pal.benchWood, 'timber');
    g.box(CX - bHW, 13, bz + 1, CX + bHW, 14, bz + 5, pal.benchWood, 'timber');
    // Iron stanchions grounding benches solidly onto deck floor at y = 4
    for (const lx of [CX - bHW + 2, CX, CX + bHW - 2]) {
      g.box(lx - 1, 4, bz - 4, lx + 1, 13, bz + 4, pal.forged, 'forged_metal');
    }
    // End cleats tying bench into hull inner wall
    g.box(CX - bHW - 3, 12, bz - 3, CX - bHW, 14, bz + 3, pal.bogOakDark, 'timber');
    g.box(CX + bHW, 12, bz - 3, CX + bHW + 3, 14, bz + 3, pal.bogOakDark, 'timber');
  }

  // 5. Stern ferryman steering sweep oar (mounted in iron pivot yoke at transom)
  g.box(CX - 2, 24, zStern - 1, CX + 2, 31, zStern + 2, pal.forged, 'forged_metal');
  g.box(CX - 3, 29, zStern - 1, CX + 3, 30, zStern + 2, pal.brass, 'brass');
  drawBeam(g, [CX, 30, zStern + 28], [CX, 22, 6], 1.25, 1.0, pal.benchWood, 'timber');
  // Shaped flat steering blade dipping cleanly astern
  g.box(CX - 1, 16, 6, CX + 1, 25, 15, pal.benchWood, 'timber');
  // Iron handle grip at forward sweep end
  g.box(CX - 1, 29, zStern + 26, CX + 1, 31, zStern + 30, pal.brass, 'brass');

  // 6. Glowing Cyan Karst-Crystal Bow Lantern Pedestal (rising to y = 64 -> ~2.28m!)
  const lcx = CX;
  const lcz = 158;
  // Heavy iron tripod-gusseted mast post rooted straight into foredeck
  g.box(lcx - 5, 21, lcz - 5, lcx + 5, 24, lcz + 5, pal.forged, 'forged_metal');
  drawBeam(g, [lcx, 22, lcz], [lcx, 42, lcz], 2.2, 1.6, pal.iron, 'iron');
  drawBeam(g, [lcx - 5, 22, lcz - 4], [lcx, 34, lcz], 0.9, 0.85, pal.forged, 'forged_metal');
  drawBeam(g, [lcx + 5, 22, lcz - 4], [lcx, 34, lcz], 0.9, 0.85, pal.forged, 'forged_metal');
  // Riveted iron brazier saucer cradling the crystal cluster
  g.box(lcx - 6, 40, lcz - 6, lcx + 6, 43, lcz + 6, pal.forged, 'forged_metal');
  g.box(lcx - 7, 43, lcz - 7, lcx + 7, 44, lcz + 7, pal.brass, 'brass');
  // Open forged-iron arched lantern crown bars framing the cyan crystal spires
  for (const [sx, sz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) {
    drawBeam(g, [lcx + sx, 44, lcz + sz], [lcx + sx * 0.4, 59, lcz + sz * 0.4], 0.9, 0.8, pal.iron, 'iron');
  }
  // Ornate pointed iron finial cap atop lantern cage (y = 64)
  g.box(lcx - 4, 58, lcz - 4, lcx + 4, 60, lcz + 4, pal.forged, 'forged_metal');
  g.box(lcx - 2, 61, lcz - 2, lcx + 2, 62, lcz + 2, pal.brass, 'brass');
  drawBeam(g, [lcx, 62, lcz], [lcx, 64, lcz], 0.9, 0.7, pal.brass, 'brass');

  // Faceted glowing cyan karst-crystal cluster seated directly inside brazier saucer
  drawBeam(g, [lcx, 43, lcz], [lcx, 56, lcz], 2.4, 1.0, pal.crystalGlow, 'emissive_rune');
  drawBeam(g, [lcx - 2, 43, lcz + 1], [lcx - 4, 52, lcz + 2], 1.5, 0.8, pal.crystalGlass, 'glass');
  drawBeam(g, [lcx + 2, 43, lcz - 1], [lcx + 4, 51, lcz - 2], 1.4, 0.8, pal.crystalGlow, 'emissive_rune');
  drawBeam(g, [lcx + 1, 43, lcz + 2], [lcx + 2, 49, lcz + 4], 1.2, 0.7, pal.crystalGlass, 'glass');

  // Twin compact aft cyan marker crystal sconces on stern quarters
  for (const s of [-1, 1]) {
    const mx = CX + s * 22;
    const mz = 26;
    g.box(mx - 2, 23, mz - 2, mx + 2, 30, mz + 2, pal.forged, 'forged_metal');
    g.box(mx - 1, 30, mz - 1, mx + 1, 36, mz + 1, pal.crystalGlow, 'emissive_rune');
    g.box(mx - 2, 36, mz - 2, mx + 2, 37, mz + 2, pal.iron, 'iron');
    // Connect rear marker cap down to post via thin iron bars (6-connected)
    g.box(mx - 2, 30, mz - 2, mx - 2, 36, mz - 2, pal.iron, 'iron');
    g.box(mx + 2, 30, mz + 2, mx + 2, 36, mz + 2, pal.iron, 'iron');
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    groundOffsetY: 0,
  });
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
