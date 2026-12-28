/**
 * @file src/content/packs/maritime/regional_vessels_and_skiffs/vsl_mir_mistfen_reed_punt_skiff.js
 * Wave 6C-3 Regional Watercraft 2/4: `vsl_mir_mistfen_reed_punt_skiff`
 * (Mistfen Reed Punt Skiff / 迷雾泽捆芦撑杆平底沼泽舟)
 *
 * Sculpted at 0.03125m micro-voxel precision (~4.6m long x 1.7m beam x 2.0m tall):
 * - Flat-bottomed swamp punting skiff built from dark wet-stained cypress planks
 *   with gently raked flat punt bow/stern ramps and grounded bottom wear runners.
 * - Bundled olive-golden marsh-reed gunwale fenders lashed along both rails with
 *   dark hemp binding cords and clinging bog-moss patches near the chine seam.
 * - Overhanging swan-neck forged-iron mist-lantern pole at the prow bearing a
 *   glass-and-iron cage lantern glowing warm marsh-amber.
 * - Woven wicker eel-basket creel, coiled mooring line, glazed apothecary jug,
 *   and a long angled hardwood punt pole with iron forked mud-foot resting in
 *   the deck crutch brackets.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static water.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'vsl_mir_mistfen_reed_punt_skiff';

const VS = 0.03125;
const DIM_X = 68;
const DIM_Y = 74;
const DIM_Z = 160;
const CX = 34;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'thatch',
  'iron',
  'forged_metal',
  'brass',
  'foliage',
  'fur',
  'glaze',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '迷雾泽芦苇撑杆平底舟',
  nameEn: 'Mistfen Reed Punt Skiff',
  lore: '迷雾沼泽采药人与渔户常用的平底撑杆小舟，湿沉柏木船底两侧绑扎防撞芦苇束舷帮，船首挑起铸铁雾灯长杆，舱内配柳条鳗鱼篓、釉陶药罐与斜架长撑杆。',
  category: 'vessel',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'neutral_mistfen_apothecary_coven',
  propulsionRig: 'oar_skiff',
  lengthM: 4.59,
  beamM: 1.72,
  heightM: 2.0,
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze(['mistfen_willow_mire']),
  tags: Object.freeze([
    'regional_vessels_and_skiffs',
    'mistfen',
    'reed_punt',
    'skiff',
    'maritime',
    'watercraft',
    'mistfen_willow_mire',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_punt_stern_deck',
    role: 'helm',
    position: Object.freeze({ x: 0, y: 0.44, z: -1.78 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_punt_eel_basket',
    role: 'crew_deck',
    position: Object.freeze({ x: 0.25, y: 0.56, z: 0.55 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
]);

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function hash2(a, b, seed = 53) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** 6-connected tapered beam. */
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
    cypressDark: paint('timber', 0x2b261f, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.09 }),
    cypressMid: paint('timber', 0x463a2d, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.10 }),
    cypressDeck: paint('timber', 0x5c4a36, { plane: 'xz', grainAxis: 'z', plankW: 3, plankLen: 18, variance: 0.10 }),
    puntPole: paint('timber', 0x7a5c3a, { plane: 'xz', grainAxis: 'z', plankW: 2, plankLen: 12, variance: 0.09 }),
    endgrain: paint('endgrain', 0x8f714c, { variance: 0.09 }),
    reedGold: paint('thatch', 0x8d824b, { plane: 'zy', courseH: 2, blockW: 6, variance: 0.11 }),
    reedGreen: paint('thatch', 0x5b6a3b, { plane: 'zy', courseH: 2, blockW: 6, variance: 0.11 }),
    wicker: paint('thatch', 0x9c7b4a, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.09 }),
    twine: paint('fur', 0x3b2c1d, { variance: 0.08 }),
    moss: paint('fur', 0x3d5c2f, { variance: 0.12 }),
    iron: paint('metal', 0x32373d, { variance: 0.08 }),
    forged: paint('metal', 0x23272c, { variance: 0.07 }),
    brass: paint('metal', 0xb88f38, { variance: 0.07 }),
    jug: paint('glaze', 0x3b635a, { variance: 0.08 }),
    jugLip: paint('glaze', 0x628c7f, { variance: 0.07 }),
    glassPale: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xbad9cc : 0x9ec4b8),
    mistGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffe28a : 0xffba4d),
  };
}

/** Punt hull silhouette: flat midship bottom with raked flat swim-heads fore and aft. */
function puntMetrics(z) {
  const zStern = 6;
  const zBow = 140;
  const t = (z - zStern) / (zBow - zStern);
  // Wide flat swim-head punt tapering gently near ends
  let halfBottom = 20.5;
  let bottomY = 2;
  let topY = 17;
  if (t < 0.20) {
    const u = (0.20 - t) / 0.20;
    halfBottom = 20.5 - u * 7.5;
    bottomY = Math.round(2 + u * u * 11);
    topY = Math.round(17 + u * 5);
  } else if (t > 0.78) {
    const u = (t - 0.78) / 0.22;
    halfBottom = 20.5 - u * 10.5;
    bottomY = Math.round(2 + u * u * 12);
    topY = Math.round(17 + u * 6);
  }
  const flare = 3.2;
  return { t, halfBottom, flare, bottomY, topY };
}

/** Ribbed wicker eel-basket creel with tapered funnel opening. */
function buildEelBasket(g, bx, yBase, bz, pal) {
  const len = 18;
  for (let dz = 0; dz < len; dz += 1) {
    const u = dz / (len - 1);
    const r = u < 0.25 ? 3.8 + u * 6.5 : 5.4 - Math.pow((u - 0.25) / 0.75, 1.4) * 2.2;
    const isHoop = dz === 1 || dz === 6 || dz === 11 || dz === 16;
    const ir = Math.ceil(r + 0.6);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dy);
        // Hollow interior shell visible from open end
        if (d <= r + 0.2 && (d >= r - 1.45 || dz <= 1)) {
          const py = Math.round(yBase + 5 + dy);
          const px = bx + dx;
          const pz = bz + dz;
          if (!g.inBounds(px, py, pz)) continue;
          const weave = (dx + dy + dz) & 1;
          const col = isHoop
            ? pal.twine
            : weave === 0
              ? pal.wicker
              : pal.reedGold;
          const mat = isHoop ? 'fur' : 'thatch';
          g.set(px, py, pz, evalCol(col, px, py, pz), mat);
        }
      }
    }
  }
  // Wooden rest chocks grounding basket solidly into duckboard floor
  g.box(bx - 3, yBase, bz + 2, bx + 3, yBase + 1, bz + 4, pal.cypressDark, 'timber');
  g.box(bx - 3, yBase, bz + 12, bx + 3, yBase + 1, bz + 14, pal.cypressDark, 'timber');
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  const zStern = 6;
  const zBow = 140;

  // 1. Grounded twin flat-bottom cypress wear runners (y = 0..2, 3 vox wide for crisp LOD1 grounding)
  for (let z = 32; z <= 112; z += 1) {
    g.box(CX - 14, 0, z, CX - 11, 2, z, pal.cypressDark, 'timber');
    g.box(CX + 11, 0, z, CX + 14, 2, z, pal.cypressDark, 'timber');
    // Iron rub-strip shoes under runner noses & tails
    if (z <= 36 || z >= 108 || z % 24 === 0) {
      g.box(CX - 14, 0, z, CX - 11, 1, z, pal.forged, 'forged_metal');
      g.box(CX + 11, 0, z, CX + 14, 1, z, pal.forged, 'forged_metal');
    }
  }

  // 2. Flat-bottomed dark-cypress plank hull with flared lapstrake sides
  for (let z = zStern; z <= zBow; z += 1) {
    const { halfBottom, flare, bottomY, topY } = puntMetrics(z);
    const hb = Math.round(halfBottom);
    // Flat bottom deck planks (2 vox thick)
    for (let x = CX - hb; x <= CX + hb; x += 1) {
      g.set(x, bottomY, z, pal.cypressDark(x, bottomY, z), 'timber');
      g.set(x, bottomY + 1, z, pal.cypressDeck(x, bottomY + 1, z), 'timber');
    }

    // Gently flared side planking walls
    for (let y = bottomY; y <= topY; y += 1) {
      const uY = (y - bottomY) / Math.max(1, topY - bottomY);
      const sideX = Math.round(halfBottom + flare * uY);
      const isStrake = ((y - bottomY) % 4 === 0) && y < topY;
      for (const s of [-1, 1]) {
        const px = CX + s * sideX;
        const innerX = px - s;
        const isMoss = y <= bottomY + 4 && hash2(z, y, 17) > 0.72;
        const col = isMoss
          ? pal.moss
          : y <= bottomY + 5
            ? pal.cypressDark
            : isStrake
              ? (xx, yy, zz) => lerpColorHex(pal.cypressMid(xx, yy, zz), pal.cypressDark(xx, yy, zz), 0.5)
              : pal.cypressMid;
        const mat = isMoss ? 'foliage' : 'timber';
        if (g.inBounds(px, y, z)) g.set(px, y, z, evalCol(col, px, y, z), mat);
        if (g.inBounds(innerX, y, z)) g.set(innerX, y, z, pal.cypressDark(innerX, y, z), 'timber');
      }
    }

    // Interior floor cross-ribs every 12 voxels
    if (z > 28 && z < 118 && (z - 32) % 12 === 0) {
      g.box(CX - hb + 1, bottomY + 2, z, CX + hb - 1, bottomY + 3, z + 1, pal.cypressDark, 'timber');
    }

    // Raised stern punting till (platform) & narrow bow apron
    if (z <= 34) {
      const deckY = 14;
      const hw = Math.round(halfBottom + flare * ((deckY - bottomY) / Math.max(1, topY - bottomY))) - 1;
      g.box(CX - hw, deckY, z, CX + hw, deckY + 1, z, pal.cypressDeck, 'timber');
      if (z === 34) {
        g.box(CX - hw, bottomY + 2, z, CX + hw, deckY, z, pal.cypressDark, 'timber');
      }
    } else if (z >= 112) {
      const deckY = 16;
      const hw = Math.round(halfBottom + flare * ((deckY - bottomY) / Math.max(1, topY - bottomY))) - 1;
      g.box(CX - hw, deckY, z, CX + hw, deckY + 1, z, pal.cypressDeck, 'timber');
      if (z === 112) {
        g.box(CX - hw, bottomY + 2, z, CX + hw, deckY, z, pal.cypressDark, 'timber');
      }
    }
  }

  // Flat transom end-boards capping bow & stern ramps
  for (const [ez, dir] of [[zStern, -1], [zBow, 1]]) {
    const m = puntMetrics(ez);
    const hw = Math.round(m.halfBottom + m.flare);
    g.box(CX - hw, m.bottomY, ez, CX + hw, m.topY, ez + dir, pal.cypressDark, 'timber');
    g.box(CX - hw, m.topY, ez - 1, CX + hw, m.topY + 1, ez + dir, pal.brassDark || pal.endgrain, 'endgrain');
    // Iron edge strap protecting punt nose
    g.box(CX - hw + 1, m.bottomY + 1, ez + dir, CX + hw - 1, m.bottomY + 2, ez + dir, pal.forged, 'forged_metal');
  }

  // Midship wooden seating thwart bench
  g.box(CX - 22, 11, 66, CX + 22, 13, 75, pal.cypressDeck, 'timber');
  g.box(CX - 23, 8, 68, CX - 20, 11, 73, pal.cypressDark, 'timber');
  g.box(CX + 20, 8, 68, CX + 23, 11, 73, pal.cypressDark, 'timber');

  // 3. Bundled marsh-reed gunwale fenders lashed along both rails!
  for (let z = 14; z <= 132; z += 1) {
    const { halfBottom, flare, topY } = puntMetrics(z);
    const outerX = Math.round(halfBottom + flare) + 1;
    const isLash = z % 14 === 0 || z % 14 === 1;
    for (const s of [-1, 1]) {
      const rx = CX + s * outerX;
      const ry = topY;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.35) {
            const px = rx + dx;
            const py = ry + dy;
            if (!g.inBounds(px, py, z)) continue;
            if (isLash) {
              g.set(px, py, z, pal.twine(px, py, z), 'fur');
            } else {
              const reedCol = ((dx + dy + Math.floor(z / 5)) & 1) === 0 ? pal.reedGold : pal.reedGreen;
              g.set(px, py, z, reedCol(px, py, z), 'thatch');
            }
          }
        }
      }
      // Subtle reed-tip ends capped with endgrain feel at front & back
      if (z === 14 || z === 132) {
        g.set(rx, ry, z, pal.endgrain(rx, ry, z), 'endgrain');
      }
    }
  }

  // 4. Overhanging swan-neck forged-iron mist-lantern pole at prow (+Z)
  const poleBaseZ = 128;
  g.box(CX - 3, 17, poleBaseZ - 3, CX + 3, 21, poleBaseZ + 3, pal.forged, 'forged_metal');
  // Riveted mounting plate brass bolts
  g.set(CX - 2, 18, poleBaseZ - 2, pal.brass(CX, 18, poleBaseZ), 'brass');
  g.set(CX + 2, 18, poleBaseZ - 2, pal.brass(CX, 18, poleBaseZ), 'brass');
  // Swept iron pole curving forward to z = 152, rising to y = 63 (2.0m height!)
  const polePts = [
    [CX, 19, poleBaseZ],
    [CX, 34, poleBaseZ + 3],
    [CX, 49, poleBaseZ + 8],
    [CX, 59, poleBaseZ + 14],
    [CX, 62, poleBaseZ + 21],
    [CX, 56, poleBaseZ + 24],
  ];
  for (let i = 0; i < polePts.length - 1; i += 1) {
    drawBeam(g, polePts[i], polePts[i + 1], 1.15 - i * 0.08, 1.08 - i * 0.08, pal.iron, 'iron');
  }
  // Scroll curl brace under arch neck
  drawBeam(g, [CX, 45, poleBaseZ + 7], [CX, 55, poleBaseZ + 15], 0.72, 0.72, pal.forged, 'forged_metal');

  // Hanging Mistfen cage lantern centered beneath [CX, 56, 152]
  const lx = CX;
  const lz = poleBaseZ + 24;
  drawBeam(g, [lx, 56, lz], [lx, 52, lz], 0.72, 0.72, pal.forged, 'forged_metal');
  // Stepped wrought-iron rain hood
  g.box(lx - 4, 49, lz - 4, lx + 4, 50, lz + 4, pal.forged, 'forged_metal');
  g.box(lx - 2, 51, lz - 2, lx + 2, 52, lz + 2, pal.brass, 'brass');
  // Luminous amber marsh-glow core behind open corner bars + side glass strips
  g.box(lx - 2, 42, lz - 2, lx + 2, 48, lz + 2, pal.mistGlow, 'emissive_rune');
  g.box(lx - 3, 41, lz - 3, lx + 3, 41, lz + 3, pal.forged, 'forged_metal');
  for (const sx of [-3, 3]) {
    for (const sz of [-3, 3]) {
      g.box(lx + sx, 41, lz + sz, lx + sx, 49, lz + sz, pal.iron, 'iron');
    }
  }
  // Delicate pale sea-green glass pane inlays on mid corners
  for (const s of [-3, 3]) {
    g.box(lx + s, 43, lz - 1, lx + s, 47, lz + 1, pal.glassPale, 'glass');
    g.box(lx - 1, 43, lz + s, lx + 1, 47, lz + s, pal.glassPale, 'glass');
  }
  // Keep outer corner faces glowing clearly too (recess bars only)
  g.box(lx - 1, 44, lz - 1, lx + 1, 46, lz + 1, pal.mistGlow, 'emissive_rune');

  // 5. Interior narrative cargo: wicker eel-basket, marsh herb apothecary jug & rope coil
  buildEelBasket(g, CX + 7, 4, 84, pal);

  // Glazed green ceramic apothecary jug nestled beside basket
  const jx = CX - 9;
  const jz = 92;
  const jugProfile = [
    [4, 2.5], [5, 3.3], [6, 3.8], [7, 4.0], [8, 4.0], [9, 3.6], [10, 2.8], [11, 2.0], [12, 2.3], [13, 1.8],
  ];
  for (const [yy, rr] of jugProfile) {
    const ir = Math.ceil(rr);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= rr) {
          g.set(jx + dx, yy, jz + dz, yy >= 11 ? pal.jugLip(jx, yy, jz) : pal.jug(jx + dx, yy, jz + dz), 'glaze');
        }
      }
    }
  }
  // Rope-wrapped jug handle
  g.box(jx + 4, 8, jz, jx + 5, 11, jz, pal.twine, 'fur');
  g.set(jx + 3, 11, jz, pal.twine(jx, 11, jz), 'fur');

  // Coiled marsh hawser rope on stern punting platform
  for (let dy = 0; dy < 3; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 3.8 - dy * 0.3 && d >= 1.2) {
          g.set(CX + 9 + dx, 16 + dy, 20 + dz, pal.wicker(CX + 9 + dx, 16 + dy, 20 + dz), 'thatch');
        }
      }
    }
  }

  // 6. Long angled wooden punt pole resting cleanly across stern crutch & port bow bracket
  const poleA = [CX - 14, 16, 12]; // stern end resting on stern punting deck
  const poleB = [CX - 18, 34, 136]; // long angled tip rising cleanly ahead of port bow
  // Timber crutch brackets anchoring pole firmly to hull (6-connected)
  g.box(CX - 15, 14, 15, CX - 13, 17, 17, pal.cypressDark, 'timber');
  g.box(CX - 17, 12, 70, CX - 15, 22, 72, pal.cypressDark, 'timber');
  g.box(CX - 19, 17, 114, CX - 16, 30, 116, pal.cypressDark, 'timber');
  drawBeam(g, poleA, poleB, 1.05, 0.92, pal.puntPole, 'timber');
  // Forged-iron forked mud-foot shoe on stern-lower end of punt pole
  g.box(poleA[0] - 2, poleA[1] - 1, poleA[2] - 2, poleA[0] + 2, poleA[1] + 1, poleA[2] + 1, pal.forged, 'forged_metal');
  g.box(poleA[0] - 2, poleA[1], poleA[2] - 5, poleA[0] - 1, poleA[1] + 1, poleA[2] - 2, pal.iron, 'iron');
  g.box(poleA[0] + 1, poleA[1], poleA[2] - 5, poleA[0] + 2, poleA[1] + 1, poleA[2] - 2, pal.iron, 'iron');

  // Brass mooring cleat at stern starboard
  g.box(CX + 17, 17, 18, CX + 19, 19, 24, pal.brass, 'brass');
  g.box(CX + 18, 15, 20, CX + 18, 17, 22, pal.iron, 'iron');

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
