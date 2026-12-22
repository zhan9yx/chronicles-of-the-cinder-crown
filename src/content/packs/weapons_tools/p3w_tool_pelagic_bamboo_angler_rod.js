/**
 * @file src/content/packs/weapons_tools/p3w_tool_pelagic_bamboo_angler_rod.js
 * Phase 3 Wave P3A15 (Part B Portable Fishing Tool - AtomicSpec v1 item):
 * `c2_wep_tool_pelagic_bamboo_angler_rod` (远洋青竹海钓竿 / Pelagic Bamboo Sea Angler Rod).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, 1.75m character proportion):
 * - Fire-cured green-gold segmented bamboo fishing rod with clearly sculpted bamboo nodes,
 *   silk thread whippings, and a graceful upper curve (>= 2x2 even at tip for LOD1 stability).
 * - Forged-brass multiplying fishing reel with side-plate gear trim, spooled line, and
 *   turned rosewood crank knob, plus forged-brass line-guide rings (`forged_metal`).
 * - Cork & hemp-cord wrapped grip with brass butt cap resting cleanly at y = 0.
 * - Continuous 2x2 braided fishing line threading through the guide rings to a plump
 *   red-and-white lacquered wooden bobber float and a forged-silver barbed fishhook.
 * - Zero heavy pedestal or stand; groundOffsetY = 0, bufMinY = 0.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_wep_tool_pelagic_bamboo_angler_rod';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // <= 0.010m portable tool fine detail standard
const DIM_X = 64;
const DIM_Y = 200;
const DIM_Z = 24;
const CX = 32;
const CZ = 12;

const BASE_X = 18;
const ROD_TOP_Y = 192;
const CURVE_START_Y = 104;
const CURVE_REACH_X = 27;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.288, 1.552, 0.104]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'fishing_rod',
      'gathering_tool',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

const PAL = Object.freeze({
  bambooOliveDark: 0x4b632d,
  bambooOliveMid: 0x67833c,
  bambooGoldMid: 0x9e8c3f,
  bambooGoldBright: 0xc2ab53,
  bambooRoasted: 0x7a5c2a,
  bambooNodeDark: 0x3b2c18,
  corkLight: 0xd4ad7a,
  corkMid: 0xb68a56,
  corkDark: 0x8f6638,
  hempCord: 0x7d684c,
  hempCordDark: 0x574630,
  silkWrapRed: 0x9e2624,
  brassDeep: 0x8a6522,
  brassMid: 0xc2953a,
  brassBright: 0xe3ba5b,
  rosewoodKnob: 0x4f231a,
  lineSilver: 0xdce8f0,
  lineSpoolBlue: 0x8fa8ba,
  bobberRed: 0xc82525,
  bobberRedBright: 0xe63c35,
  bobberWhite: 0xf4f0e6,
  bobberCreamShadow: 0xd6cfc0,
  hookSilverDark: 0x8896a6,
  hookSilverBright: 0xe2ecf5,
});

function setSafe(g, x, y, z, col, mat = 'bamboo_wood') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'bamboo_wood') {
  const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const bx = Math.min(DIM_X - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const by = Math.min(DIM_Y - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const bz = Math.min(DIM_Z - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function drawThickLine(g, x0, y0, z0, x1, y1, z1, col, mat = 'forged_metal') {
  const steps = Math.max(
    1,
    Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2),
  );
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const fx = Math.round(x0 + (x1 - x0) * t);
    const fy = Math.round(y0 + (y1 - y0) * t);
    const fz = Math.round(z0 + (z1 - z0) * t);
    // 2x2 cross-section guarantees continuity after LOD1 2x2x2 downsampling
    boxSafe(g, fx, fy, fz, fx + 1, fy, fz + 1, col, mat);
  }
}

function rodCenterX(y) {
  if (y <= CURVE_START_Y) return BASE_X;
  const t = Math.min(1, (y - CURVE_START_Y) / (ROD_TOP_Y - CURVE_START_Y));
  return BASE_X + CURVE_REACH_X * Math.pow(t, 2.05);
}

function buildButtAndCorkGrip(g) {
  // Forged-brass butt cap resting flat at y = 0 (minY === 0)
  for (let y = 0; y <= 4; y++) {
    const r = y === 0 ? 2.4 : 2.8;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dz * dz <= r * r) {
          const col = y === 4 || (dx + dz === 0) ? PAL.brassBright : (y === 0 ? PAL.brassDeep : PAL.brassMid);
          setSafe(g, BASE_X + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // Cork & hemp-cord wrapped grip (y = 5..35)
  for (let y = 5; y <= 35; y++) {
    const isUpperCollar = y >= 33 || (y >= 22 && y <= 24);
    const isHempBand = y >= 9 && y <= 21;
    const r = isUpperCollar ? 2.85 : (isHempBand ? 2.75 : 2.55);
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dz * dz > r * r) continue;
        if (isUpperCollar) {
          const col = y === 23 || y === 34 ? PAL.brassBright : PAL.brassMid;
          setSafe(g, BASE_X + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isHempBand) {
          // Helical criss-cross hemp twine wrapping
          const wrapA = ((y + dx + dz) % 4 + 4) % 4;
          const wrapB = ((y - dx + dz) % 4 + 4) % 4;
          const col = wrapA === 0 || wrapB === 0 ? PAL.hempCordDark : PAL.hempCord;
          setSafe(g, BASE_X + dx, y, CZ + dz, col, 'cord_hemp');
        } else {
          // Warm speckled cork handle
          const grain = Math.abs((y * 7 + dx * 13 + dz * 17) % 5);
          const col = grain === 0 ? PAL.corkDark : (grain <= 2 ? PAL.corkLight : PAL.corkMid);
          setSafe(g, BASE_X + dx, y, CZ + dz, col, 'timber_oak');
        }
      }
    }
  }
}

function buildBrassMultiplyingReel(g) {
  const reelY = 30;
  const reelX = BASE_X + 7;

  // Forged-brass reel foot stem locking into the rod reel seat
  boxSafe(g, BASE_X + 2, reelY - 3, CZ - 1, BASE_X + 5, reelY + 3, CZ + 1, PAL.brassDeep, 'forged_metal');
  boxSafe(g, BASE_X + 3, reelY - 1, CZ - 1, reelX - 2, reelY + 1, CZ + 1, PAL.brassMid, 'forged_metal');

  // Cylindrical brass reel body (side plates + inner braided line spool)
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const dist2 = dx * dx + dy * dy;
      if (dist2 > 29) continue;
      for (let dz = -4; dz <= 4; dz++) {
        const isSidePlate = Math.abs(dz) >= 3;
        const isRim = dist2 >= 20;
        if (isSidePlate) {
          let col = PAL.brassMid;
          if (isRim) {
            col = (dx + dy) % 2 === 0 ? PAL.brassBright : PAL.brassDeep;
          } else if (dist2 <= 4) {
            col = PAL.brassBright;
          }
          setSafe(g, reelX + dx, reelY + dy, CZ + dz, col, 'forged_metal');
        } else if (dist2 <= 18) {
          // Wound silver-blue fishing line inside the brass drum
          const col = (dy + dz) % 2 === 0 ? PAL.lineSilver : PAL.lineSpoolBlue;
          setSafe(g, reelX + dx, reelY + dy, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // Brass spool frame pillars connecting the two side plates
  boxSafe(g, reelX - 4, reelY - 5, CZ - 3, reelX - 3, reelY - 4, CZ + 3, PAL.brassBright, 'forged_metal');
  boxSafe(g, reelX + 3, reelY - 5, CZ - 3, reelX + 4, reelY - 4, CZ + 3, PAL.brassBright, 'forged_metal');
  boxSafe(g, reelX - 4, reelY + 4, CZ - 3, reelX - 3, reelY + 5, CZ + 3, PAL.brassBright, 'forged_metal');

  // Crank arm & turned dark rosewood handle knob on +Z side
  boxSafe(g, reelX - 1, reelY - 1, CZ + 4, reelX + 1, reelY + 1, CZ + 6, PAL.brassBright, 'forged_metal');
  boxSafe(g, reelX, reelY, CZ + 5, reelX + 4, reelY + 4, CZ + 6, PAL.brassMid, 'forged_metal');
  boxSafe(g, reelX + 3, reelY + 3, CZ + 6, reelX + 5, reelY + 5, CZ + 8, PAL.rosewoodKnob, 'timber_walnut');
}

function buildSegmentedBambooRod(g) {
  const nodeYs = [54, 76, 98, 120, 142, 164, 180];

  for (let y = 36; y <= ROD_TOP_Y; y++) {
    const cx = rodCenterX(y);
    const t = (y - 36) / (ROD_TOP_Y - 36);
    const isNode = nodeYs.some((ny) => Math.abs(y - ny) <= 1);
    const isSilkWrap = nodeYs.some((ny) => y === ny + 2 || y === ny - 2);

    if (t < 0.45) {
      // Lower stout bamboo culm (radius ~2.1 -> 1.7)
      const r = isNode ? 2.45 : 2.1 - t * 0.85;
      const rad = Math.ceil(r);
      for (let dz = -rad; dz <= rad; dz++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (dx * dx + dz * dz > r * r) continue;
          let col = PAL.bambooOliveMid;
          if (isNode) {
            col = dz <= 0 ? PAL.bambooNodeDark : PAL.bambooRoasted;
          } else if (isSilkWrap) {
            col = PAL.silkWrapRed;
          } else {
            const band = Math.floor(y / 6) % 3;
            col = dx > 0
              ? (band === 0 ? PAL.bambooGoldBright : PAL.bambooGoldMid)
              : (band === 2 ? PAL.bambooOliveDark : PAL.bambooOliveMid);
          }
          setSafe(g, Math.round(cx) + dx, y, CZ + dz, col, 'bamboo_wood');
        }
      }
    } else if (t < 0.78) {
      // Mid tapered fire-cured bamboo section (3x3 solid core)
      const ix = Math.round(cx);
      const half = isNode ? 2 : 1;
      for (let dz = -half; dz <= half; dz++) {
        for (let dx = -half; dx <= half; dx++) {
          if (isNode && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          let col = dx > 0 ? PAL.bambooGoldBright : PAL.bambooOliveMid;
          if (isNode) col = PAL.bambooNodeDark;
          else if (isSilkWrap) col = PAL.silkWrapRed;
          else if ((y + dx) % 5 === 0) col = PAL.bambooRoasted;
          setSafe(g, ix + dx, y, CZ + dz, col, 'bamboo_wood');
        }
      }
    } else {
      // Upper flexible curved bamboo tip: strictly >= 2x2 cross-section for LOD1 continuity
      const ix = Math.round(cx);
      const col = isNode
        ? PAL.bambooNodeDark
        : (isSilkWrap ? PAL.silkWrapRed : (y % 4 === 0 ? PAL.bambooGoldMid : PAL.bambooGoldBright));
      boxSafe(g, ix - 1, y, CZ - 1, ix, y, CZ, col, 'bamboo_wood');
      if (isNode) {
        setSafe(g, ix + 1, y, CZ - 1, PAL.bambooRoasted, 'bamboo_wood');
        setSafe(g, ix + 1, y, CZ, PAL.bambooRoasted, 'bamboo_wood');
      }
    }
  }
}

function buildBrassGuideRingsAndLine(g) {
  const guideYs = [56, 80, 104, 128, 152, 174];
  const guidePoints = [];

  // Start point at top front of the brass reel spool
  guidePoints.push([BASE_X + 10, 36]);

  for (const gy of guideYs) {
    const rx = Math.round(rodCenterX(gy));
    const offset = gy < 120 ? 4 : 3;
    const ringX = rx + offset;

    // Brass guide foot soldered onto the silk-wrapped bamboo node
    boxSafe(g, rx + 1, gy - 1, CZ - 1, ringX, gy, CZ, PAL.brassDeep, 'forged_metal');
    // Brass eyelet ring
    boxSafe(g, ringX - 1, gy - 1, CZ - 2, ringX + 1, gy + 1, CZ + 1, PAL.brassBright, 'forged_metal');
    // Clear inner eyelet hole on Z axis where possible while keeping solid frame
    g.clear(ringX, gy, CZ - 1);
    guidePoints.push([ringX + 1, gy]);
  }

  // Reinforced brass tip-top eyelet at the curved rod end
  const tipX = Math.round(rodCenterX(ROD_TOP_Y));
  boxSafe(g, tipX - 1, ROD_TOP_Y - 1, CZ - 1, tipX + 2, ROD_TOP_Y + 1, CZ + 1, PAL.brassBright, 'forged_metal');
  guidePoints.push([tipX + 2, ROD_TOP_Y]);

  // Continuous 2x2 braided fishing line threading from brass reel through every guide ring to tip
  for (let i = 0; i < guidePoints.length - 1; i++) {
    const [x0, y0] = guidePoints[i];
    const [x1, y1] = guidePoints[i + 1];
    drawThickLine(g, x0, y0, CZ - 1, x1, y1, CZ - 1, PAL.lineSilver, 'forged_metal');
  }

  // Vertical hanging fishing line descending from the curved tip down to bobber & hook
  const dropX = tipX + 2;
  const bobberTopY = 132;
  const bobberBotY = 114;
  const hookEyeY = 102;

  // Upper drop line: tip -> bobber top stem
  boxSafe(g, dropX, bobberTopY, CZ - 1, dropX + 1, ROD_TOP_Y, CZ, PAL.lineSilver, 'forged_metal');
  // Lower leader line: bobber bottom stem -> silver hook eye
  boxSafe(g, dropX, hookEyeY, CZ - 1, dropX + 1, bobberBotY, CZ, PAL.lineSilver, 'forged_metal');

  // Plump teardrop red-and-white lacquered wooden bobber float (y = 114..132)
  const bobberMidY = 123;
  const bobberCx = dropX + 0.5;
  const bobberCz = CZ - 0.5;

  // Brass bobber stem caps
  boxSafe(g, dropX, bobberTopY, CZ - 1, dropX + 1, bobberTopY + 2, CZ, PAL.brassMid, 'forged_metal');
  boxSafe(g, dropX, bobberBotY - 2, CZ - 1, dropX + 1, bobberBotY, CZ, PAL.brassMid, 'forged_metal');

  for (let y = bobberBotY; y <= bobberTopY; y++) {
    const ny = (y - bobberMidY) / 9.0; // -1..1
    // Slight teardrop profile: fuller upper-middle belly, tapered bottom
    const radius = Math.sqrt(Math.max(0, 1 - ny * ny)) * (ny >= 0 ? 4.2 : 3.8 + ny * 0.4);
    const rCeil = Math.ceil(radius) + 1;
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const px = Math.round(bobberCx + dx);
        const pz = Math.round(bobberCz + dz);
        const dist = Math.hypot(px - bobberCx, pz - bobberCz);
        if (dist > radius) continue;
        let col;
        if (y >= bobberMidY + 1) {
          col = dx < 0 ? PAL.bobberRedBright : PAL.bobberRed;
        } else if (y === bobberMidY) {
          // Crisp gold-brass equatorial lacquer band
          setSafe(g, px, y, pz, PAL.brassBright, 'forged_metal');
          continue;
        } else {
          col = dx < 0 ? PAL.bobberWhite : PAL.bobberCreamShadow;
        }
        setSafe(g, px, y, pz, col, 'glazed_ceramic');
      }
    }
  }

  // Sculpted forged-silver J-shaped barbed fishhook (y = 84..103, 2x2 thick for LOD1 safety)
  // Upper hook eyelet ring
  boxSafe(g, dropX - 1, hookEyeY, CZ - 1, dropX + 2, hookEyeY + 2, CZ, PAL.hookSilverBright, 'forged_metal');
  // Straight silver shank
  boxSafe(g, dropX, 90, CZ - 1, dropX + 1, hookEyeY, CZ, PAL.hookSilverBright, 'forged_metal');
  // Curved U-bend at bottom of hook
  boxSafe(g, dropX - 1, 86, CZ - 1, dropX + 1, 90, CZ, PAL.hookSilverDark, 'forged_metal');
  boxSafe(g, dropX - 5, 84, CZ - 1, dropX, 86, CZ, PAL.hookSilverBright, 'forged_metal');
  boxSafe(g, dropX - 7, 86, CZ - 1, dropX - 5, 89, CZ, PAL.hookSilverBright, 'forged_metal');
  // Upward-pointing hook tip & inward barb
  boxSafe(g, dropX - 7, 89, CZ - 1, dropX - 6, 95, CZ, PAL.hookSilverBright, 'forged_metal');
  boxSafe(g, dropX - 5, 92, CZ - 1, dropX - 4, 93, CZ, PAL.hookSilverDark, 'forged_metal');
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildButtAndCorkGrip(g);
  buildBrassMultiplyingReel(g);
  buildSegmentedBambooRod(g);
  buildBrassGuideRingsAndLine(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '远洋青竹海钓竿',
  nameZh: '远洋青竹海钓竿',
  nameEn: 'Pelagic Bamboo Sea Angler Rod',
  category: 'tool',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
