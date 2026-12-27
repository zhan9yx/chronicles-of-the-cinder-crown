/**
 * @file src/content/packs/subterranean/subterranean_crossings_and_chasm/sub_drow_obsidian_chain_span.js
 * Underdark Drow Obsidian Chain Span (`underdark_mycelium_cavern` / `deepwell_mycelium`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~8.80m x 3.00m x 3.60m tall):
 * - Sharp-faceted chamfered obsidian and dark-basalt abutment piers with stepped stairs
 *   and pointed slate gothic buttress fins
 * - Four towering spire pylons crowned with wrought-silver claws cradling violet crystals
 * - 6-connected wrought-silver catenary suspension chains with sculpted chain-link bulbs,
 *   spiderweb diagonal lacing, vertical droppers, and anchored back-stay deadman rings
 * - Perforated blackened wrought-iron grate tread deck braced by longitudinal spine girders
 *   and pointed under-deck silver-trimmed arches
 * - Six deck-mounted violet crystal stanchions and deep plum house silk pennants
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'sub_drow_obsidian_chain_span';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY_ID = 'neutral_astral_monastic_order';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'forged_metal',
  'iron',
  'brass',
  'silk',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.1) {
      if (g.inBounds(px, py, pz)) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
        g.set(px, py, pz, col, matKey);
      }
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

function insideChamfer(dx, dz, hx, hz, cut) {
  return Math.abs(dx) <= hx && Math.abs(dz) <= hz && (Math.abs(dx) + Math.abs(dz)) <= (hx + hz - cut);
}

/**
 * Primary wrought-silver suspension chain catenary (y=58 at pylons down to y=32 midspan).
 */
function mainChainY(dx) {
  const u = clamp(Math.abs(dx) / 58, 0, 1);
  return Math.round(32 + u * u * 26);
}

/**
 * Iron-grate deck elevation (taut gentle catenary: y=22 at piers down to y=19 midspan).
 */
function deckY(dx) {
  const u = clamp(Math.abs(dx) / 58, 0, 1);
  return Math.round(19 + u * u * 3);
}

/**
 * Sculpt a thick 6-connected wrought-silver chain curve with sculpted link collars every 6 vox.
 */
function drawSilverChain(g, x0, x1, zFixed, yFn, radius, silverFn, darkIronFn) {
  const steps = Math.max(14, Math.round(Math.abs(x1 - x0) / 2.2));
  let px = x0;
  let py = yFn(x0);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = x0 + (x1 - x0) * t;
    const ny = yFn(nx);
    drawLine6(g, px, py, zFixed, nx, ny, zFixed, silverFn, 'forged_metal', radius);
    // Alternating forged link relief collar so chain silhouettes unmistakably
    if (i % 3 === 0) {
      const lx = Math.round(nx);
      const ly = Math.round(ny);
      g.box(lx - 1, ly - 1, zFixed - 1, lx + 1, ly + 1, zFixed + 1, silverFn, 'forged_metal');
      g.set(lx, ly + 2, zFixed, 0xd8e2ee, 'forged_metal');
      g.set(lx, ly - 2, zFixed, darkIronFn(lx, ly - 2, zFixed), 'iron');
    }
    px = nx;
    py = ny;
  }
}

/**
 * Faceted glowing violet crystal prism cradled inside 4 wrought-silver prongs.
 */
function drawVioletCrystalHead(g, cx, yBase, cz, height, rad, silverFn, ironFn, glassFn, glowFn, maxY) {
  const topY = Math.min(maxY, yBase + height);
  // Obsidian/iron collar socket cup
  g.box(cx - rad - 1, yBase, cz - rad - 1, cx + rad + 1, yBase + 1, cz + rad + 1, ironFn, 'iron');
  g.box(cx - rad, yBase + 2, cz - rad, cx + rad, yBase + 2, cz + rad, silverFn, 'forged_metal');

  // Faceted glowing prism spire (2-vox core minimum for LOD1 survival)
  const midY = yBase + Math.round((topY - yBase) * 0.58);
  for (let y = yBase + 2; y <= topY; y += 1) {
    const rOuter = y <= midY ? rad : Math.max(0.6, rad * (1 - (y - midY) / Math.max(1, topY - midY + 1)));
    const ir = Math.ceil(rOuter);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dManhattan = Math.abs(dx) + Math.abs(dz);
        if (dManhattan > rOuter + 0.55) continue;
        const wx = cx + dx;
        const wz = cz + dz;
        if (!g.inBounds(wx, y, wz)) continue;
        if (dManhattan <= Math.max(1, rOuter - 0.55) || y === topY || y === topY - 1) {
          g.set(wx, y, wz, glowFn(wx, y, wz, (y - yBase) / Math.max(1, topY - yBase)), 'emissive_rune');
        } else {
          g.set(wx, y, wz, glassFn(wx, y, wz), 'glass');
        }
      }
    }
  }

  // 4 outward-flaring wrought-silver claw prongs hugging the crystal shoulders
  for (const [ox, oz] of [[-rad - 1, 0], [rad + 1, 0], [0, -rad - 1], [0, rad + 1]]) {
    drawLine6(g, cx + ox, yBase + 1, cz + oz, cx + ox, Math.min(midY, topY - 2), cz + oz, silverFn, 'forged_metal', 0.45);
  }
}

/**
 * Hanging narrow Drow plum-indigo silk house pennant (strictly RGB <= 0xf0 per channel).
 */
function drawHousePennant(g, ax, yTop, az, lenY, widthX, silkFn, silverTrimHex) {
  for (let dy = 0; dy <= lenY; dy += 1) {
    const t = dy / Math.max(1, lenY);
    const hw = Math.max(1, Math.round(widthX * 0.5 * (1 - t * 0.5)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      // Forked swallowtail cutout near bottom tip
      if (t > 0.72 && Math.abs(dx) === 0) continue;
      const isEdge = Math.abs(dx) === hw || dy === 0;
      const col = isEdge ? silverTrimHex : silkFn(ax + dx, yTop - dy, az);
      g.set(ax + dx, yTop - dy, az, col, 'silk');
      // 2-vox thickness near rod for crisp LOD1 read
      if (t < 0.55) {
        g.set(ax + dx, yTop - dy, az + 1, col, 'silk');
      }
    }
  }
}

function buildGrid() {
  const dimX = 184;
  const dimY = 78;
  const dimZ = 68;
  const cx = 92;
  const cz = 34;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4 .. 179] (176 vox = 8.80m), y: [0 .. 71] (72 vox = 3.60m), z: [4 .. 63] (60 vox = 3.00m)
  const X_MIN = cx - 88;
  const X_MAX = cx + 87;
  const Z_MIN = cz - 30;
  const Z_MAX = cz + 29;
  const Y_MAX = 71;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Sharp high-contrast Drow obsidian / wrought-silver / amethyst palette painters
  const obsidianXY = paint('ashlar', 0x262a38, { plane: 'xy', courseH: 6, blockW: 10, mortar: true, variance: 0.11 });
  const obsidianZY = paint('ashlar', 0x202432, { plane: 'zy', courseH: 6, blockW: 10, mortar: true, variance: 0.11 });
  const basaltAshlarXZ = paint('ashlar', 0x41495c, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.10 });
  const slateTile = paint('tile', 0x342f4c, { plane: 'xy', tileW: 5, tileH: 4, variance: 0.09 });
  const wroughtSilver = paint('metal', 0xbcc8da, { variance: 0.09 });
  const darkIron = paint('metal', 0x303542, { variance: 0.08 });
  const electrumBrass = paint('metal', 0xc9b48a, { variance: 0.07 });
  const houseSilk = (x, y, z) => {
    const stripe = ((x + Math.floor(y / 3)) & 1) === 0 ? 0x6c389c : 0x4b2470;
    return stripe;
  };
  const amethystGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9b5be8 : 0x622ea0;
  const violetGlow = (x, y, z, t = 0.5) => {
    if (t > 0.72) return UDK_PALETTE.glowMagentaPink;
    return lerpColorHex(0x8838e8, UDK_PALETTE.glowVioletBright, t);
  };

  // ---------------------------------------------------------------------------
  // 1. Sharp-Faceted Obsidian & Basalt Abutment Piers (exact 8.80m x 3.00m)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const xInner = side < 0 ? cx - 58 : cx + 58;
    const xOuter = side < 0 ? X_MIN : X_MAX;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let x = x0; x <= x1; x += 1) {
      const distOut = Math.abs(x - xInner);
      const isRamp = distOut > 12;
      const rampT = isRamp ? clamp((29 - distOut) / 17, 0, 1) : 1;
      const topH = Math.round(2 + rampT * 20);

      for (let z = Z_MIN; z <= Z_MAX; z += 1) {
        const dz = Math.abs(z - (cz - 0.5));
        // Sharp chamfered polygonal outer abutment taper
        const maxZHalf = isRamp ? 22 + Math.round(rampT * 7) : 29.5;
        if (dz > maxZHalf) continue;
        if (distOut > 24 && dz > 19) continue;

        for (let y = 0; y <= topH; y += 1) {
          // Battered angular inward slope on pier flanks
          const batter = Math.floor(y / 9);
          if (dz > maxZHalf - batter * 0.6 && distOut <= 12) continue;

          if (y === topH && dz <= 17) {
            g.set(x, y, z, basaltAshlarXZ(x, y, z), 'ashlar');
          } else if (y === topH && dz > 17) {
            g.set(x, y, z, slateTile(x, y, z), 'tile');
          } else if (distOut <= 1) {
            g.set(x, y, z, obsidianZY(x, y, z), 'stone');
          } else if (y <= 1) {
            g.set(x, y, z, darkIron(x, y, z), y === 0 ? 'stone' : 'ashlar');
            if (y === 0) g.set(x, y, z, obsidianXY(x, y, z), 'stone');
          } else {
            g.set(x, y, z, obsidianXY(x, y, z), 'stone');
          }
        }
      }
    }

    // Crisp grounded extreme X & Z corners (2-vox thick for exact LOD1 parity)
    const exA = side < 0 ? X_MIN : X_MAX - 1;
    for (let z = cz - 14; z <= cz + 13; z += 1) {
      g.box(exA, 0, z, exA + 1, 1, z, basaltAshlarXZ, 'ashlar');
    }
    const zBandX = side < 0 ? cx - 64 : cx + 62;
    g.box(zBandX - 3, 0, Z_MIN, zBandX + 3, 1, Z_MIN + 1, obsidianXY, 'stone');
    g.box(zBandX - 3, 0, Z_MAX - 1, zBandX + 3, 1, Z_MAX, obsidianXY, 'stone');

    // Pointed obsidian-and-slate triangular buttress fins projecting from pier flanks
    for (const sz of [-1, 1]) {
      const fx = xInner + side * 6;
      const fz = cz + sz * 26;
      for (let y = 0; y <= 24; y += 1) {
        const finW = Math.max(1, Math.round(4 - (y / 24) * 3));
        g.box(fx - 2, y, clamp(fz - (sz > 0 ? 1 : finW), Z_MIN, Z_MAX), fx + 2, y, clamp(fz + (sz > 0 ? finW : 1), Z_MIN, Z_MAX), y > 18 ? slateTile : obsidianXY, y > 18 ? 'tile' : 'stone');
      }
      // Subtle inlaid violet hairline vertical rune strip carved inside abutment buttress face
      for (let y = 5; y <= 17; y += 1) {
        const rz = clamp(cz + sz * 28, Z_MIN, Z_MAX);
        g.set(fx, y, rz, violetGlow(fx, y, rz, (y - 5) / 12), 'emissive_rune');
      }
    }

    // Sloped wrought-silver deck kerb guardrails along outer stepped stairs
    for (const sz of [-1, 1]) {
      const gz = cz + sz * 19;
      for (let distOut = 12; distOut <= 26; distOut += 1) {
        const px = xInner + side * distOut;
        const rampT = clamp((29 - distOut) / 17, 0, 1);
        const topH = Math.round(2 + rampT * 20);
        g.box(px, topH, gz - 1, px, topH + 8, gz + 1, darkIron, 'iron');
        g.set(px, topH + 9, gz, wroughtSilver(px, topH + 9, gz), 'forged_metal');
      }
      // Outer end bollard crowned with compact glowing violet shard
      const bx = xInner + side * 26;
      g.box(bx - 2, 2, gz - 2, bx + 2, 13, gz + 2, obsidianXY, 'stone');
      g.box(bx - 2, 13, gz - 2, bx + 2, 13, gz + 2, electrumBrass, 'brass');
      drawVioletCrystalHead(g, bx, 14, gz, 5, 1.1, wroughtSilver, darkIron, amethystGlass, violetGlow, Y_MAX);
    }

    // -------------------------------------------------------------------------
    // 2. Twin Sharp-Faceted Gothic Spire Pylons & Back-Stay Deadman Rings
    // -------------------------------------------------------------------------
    const pylonX = xInner + side * 2;
    for (const sz of [-1, 1]) {
      const pz = cz + sz * 20;
      for (let y = 16; y <= 61; y += 1) {
        const half = y > 52 ? 2 : y > 40 ? 3 : y > 28 ? 4 : 5;
        const cut = y > 44 ? 1 : 2;
        for (let dx = -half; dx <= half; dx += 1) {
          for (let dz = -half; dz <= half; dz += 1) {
            if (!insideChamfer(dx, dz, half, half, cut)) continue;
            const wx = pylonX + dx;
            const wz = clamp(pz + dz, Z_MIN, Z_MAX);
            const isTrimBand = y === 30 || y === 44 || y === 55;
            if (isTrimBand) {
              g.set(wx, y, wz, wroughtSilver(wx, y, wz), 'forged_metal');
            } else if (y >= 56) {
              g.set(wx, y, wz, slateTile(wx, y, wz), 'tile');
            } else {
              g.set(wx, y, wz, Math.abs(dz) >= half - 1 ? obsidianXY(wx, y, wz) : obsidianZY(wx, y, wz), 'stone');
            }
          }
        }
      }
      // Subtle electrum rivet studs around saddle collar
      g.box(pylonX - 3, 56, pz - 3, pylonX + 3, 58, pz + 3, wroughtSilver, 'forged_metal');
      g.box(pylonX - 3, 59, pz - 3, pylonX + 3, 59, pz + 3, electrumBrass, 'brass');

      // Towering glowing amethyst crystal finial crowning all 4 gothic spires (exact Y_MAX = 71 = 3.60m!)
      drawVioletCrystalHead(g, pylonX, 60, pz, 11, 2.0, wroughtSilver, darkIron, amethystGlass, violetGlow, Y_MAX);
      // 2-vox crown tip reinforcement for exact LOD1 peak preservation
      g.set(pylonX + 1, Y_MAX - 1, pz, UDK_PALETTE.glowMagentaPink, 'emissive_rune');
      g.set(pylonX, Y_MAX, pz, UDK_PALETTE.glowMagentaPink, 'emissive_rune');
      g.set(pylonX + 1, Y_MAX, pz, UDK_PALETTE.glowMagentaPink, 'emissive_rune');

      // Forged deadman anchor ring on rear outer basalt abutment
      const deadX = side < 0 ? cx - 80 : cx + 79;
      g.box(deadX - 3, 2, pz - 3, deadX + 3, 12, pz + 3, obsidianXY, 'stone');
      g.box(deadX - 2, 12, pz - 2, deadX + 2, 15, pz + 2, darkIron, 'iron');
      g.box(deadX - 2, 14, pz - 2, deadX + 2, 15, pz + 2, electrumBrass, 'brass');

      // Tensioned wrought-silver back-stay catenary chain from pylon saddle to deadman anchor
      drawLine6(g, pylonX, 57, pz, deadX, 14, pz, wroughtSilver, 'forged_metal', 1.05);
    }

    // Overhead pointed obsidian-and-silver gothic arch portal crossbar tying twin pylons
    g.box(pylonX - 2, 54, cz - 20, pylonX + 2, 57, cz + 20, darkIron, 'iron');
    g.box(pylonX - 2, 58, cz - 18, pylonX + 2, 59, cz + 18, slateTile, 'tile');
    // Subtle spiderweb silver spandrel braces inside portal arch corners
    for (const sz of [-1, 1]) {
      drawLine6(g, pylonX, 46, cz + sz * 18, pylonX, 54, cz + sz * 8, wroughtSilver, 'forged_metal', 0.6);
      drawLine6(g, pylonX, 49, cz + sz * 18, pylonX, 54, cz + sz * 12, wroughtSilver, 'forged_metal', 0.55);
      // Narrow plum house silk pennants suspended cleanly below portal lintel flanking walkway
      drawHousePennant(g, pylonX, 53, cz + sz * 12, 16, 6, houseSilk, 0xcad4e2);
    }
    // Center portal hanging violet rune diamond with silver collar chain
    drawLine6(g, pylonX, 56, cz, pylonX, 51, cz, wroughtSilver, 'forged_metal', 0.55);
    g.box(pylonX - 1, 51, cz - 1, pylonX + 1, 54, cz + 1, wroughtSilver, 'forged_metal');
    g.box(pylonX, 49, cz - 1, pylonX, 52, cz + 1, violetGlow, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 3. 6-Connected Wrought-Silver Catenary Chains & Spiderweb Suspension Lacing
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const chainZ = cz + sz * 20;
    const curbZ = cz + sz * 17;

    // Thick primary wrought-silver catenary suspension chain
    drawSilverChain(g, cx - 58, cx + 58, chainZ, (x) => mainChainY(x - cx), 1.05, wroughtSilver, darkIron);

    // Secondary lower wrought-silver tension guide rope
    drawSilverChain(
      g,
      cx - 56,
      cx + 56,
      cz + sz * 19,
      (x) => Math.round((mainChainY(x - cx) + deckY(x - cx) + 12) * 0.5),
      0.85,
      wroughtSilver,
      darkIron
    );

    // Vertical wrought-silver dropper chains & diagonal spiderweb bracing every 12 vox
    for (let dx = -48; dx <= 48; dx += 12) {
      const rx = cx + dx;
      const topY = mainChainY(dx);
      const botY = deckY(dx);
      drawLine6(g, rx, topY, chainZ, rx, botY + 1, curbZ, wroughtSilver, 'forged_metal', 0.9);
      g.box(rx - 1, botY, curbZ - 1, rx + 1, botY + 2, curbZ + 1, electrumBrass, 'brass');

      if (dx <= 36) {
        const yNextMid = Math.round((mainChainY(dx + 12) + deckY(dx + 12)) * 0.5);
        const yCurMid = Math.round((topY + botY) * 0.5);
        // Sharp Drow diamond spiderweb cross-bars (0.85 radius guarantees 0 LOD1 disconnects)
        drawLine6(g, rx, yCurMid, curbZ, rx + 12, botY + 2, curbZ, wroughtSilver, 'forged_metal', 0.85);
        drawLine6(g, rx + 12, yNextMid, curbZ, rx, botY + 2, curbZ, wroughtSilver, 'forged_metal', 0.85);
      }

      // Deck-mounted glowing violet crystal stanchions at dx = -36, 0, +36
      if (dx === -36 || dx === 0 || dx === 36) {
        const szOff = cz + sz * 21;
        g.box(rx - 2, botY - 1, clamp(szOff - 2, Z_MIN, Z_MAX), rx + 2, botY + 13, clamp(szOff + 2, Z_MIN, Z_MAX), obsidianXY, 'stone');
        g.box(rx - 2, botY + 13, clamp(szOff - 2, Z_MIN, Z_MAX), rx + 2, botY + 14, clamp(szOff + 2, Z_MIN, Z_MAX), electrumBrass, 'brass');
        drawVioletCrystalHead(g, rx, botY + 15, clamp(szOff, Z_MIN, Z_MAX), 8, 1.5, wroughtSilver, darkIron, amethystGlass, violetGlow, Y_MAX);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Perforated Iron-Grate Tread Deck & Under-Deck Silver-Edged Arches
  // ---------------------------------------------------------------------------
  for (let dx = -58; dx <= 58; dx += 1) {
    const x = cx + dx;
    const dy = deckY(dx);
    const isTransverseRib = ((dx + 60) % 6) === 0;
    const isCrossBar = ((dx + 60) % 3) === 0;

    // Outer heavy iron fascia I-beams + wrought-silver lower lip & brass rivet row (2-vox thick base for LOD1)
    for (const sz of [-1, 1]) {
      const fz = cz + sz * 17;
      g.box(x, dy - 3, fz - 1, x, dy + 1, fz + 1, darkIron, 'iron');
      g.box(x, dy - 3, fz + sz, x, dy - 2, fz + sz, wroughtSilver, 'forged_metal');
      if (isTransverseRib) {
        g.set(x, dy - 1, fz + sz, electrumBrass(x, dy - 1, fz + sz), 'brass');
      }
    }

    // Center continuous forged-iron load spine girder
    g.box(x, dy - 2, cz - 2, x, dy, cz + 2, darkIron, 'iron');
    g.set(x, dy, cz, wroughtSilver(x, dy, cz), 'forged_metal');

    // Perforated iron-grate tread deck (authentic open daylight perforations, 2-vox tie bars for LOD1!)
    for (let z = cz - 15; z <= cz + 15; z += 1) {
      const dz = Math.abs(z - cz);
      const isLongitudinalBar = (dz % 3) === 0 || dz >= 14;
      if (isTransverseRib) {
        g.set(x, dy - 1, z, darkIron(x, dy - 1, z), 'iron');
        g.set(x, dy, z, dz === 14 ? wroughtSilver(x, dy, z) : darkIron(x, dy, z), dz === 14 ? 'forged_metal' : 'iron');
      } else if (isLongitudinalBar || isCrossBar) {
        g.set(x, dy, z, darkIron(x, dy, z), 'iron');
        if (dz >= 14) g.set(x, dy - 1, z, darkIron(x, dy - 1, z), 'iron');
      }
    }

    // Under-deck pointed obsidian-and-silver arched brace beam cradling midspan
    if (Math.abs(dx) <= 56 && Math.abs(dx) >= 34) {
      const archT = (56 - Math.abs(dx)) / 22;
      const underY = Math.round(6 + archT * 11);
      for (const sz of [-1, 1]) {
        g.box(x, underY, cz + sz * 17 - 1, x, underY + 2, cz + sz * 17 + 1, darkIron, 'iron');
        g.set(x, underY, cz + sz * 17 + sz, wroughtSilver(x, underY, cz + sz * 17 + sz), 'forged_metal');
      }
    }

    // Transverse heavy under-deck I-beam struts every 12 vox
    if (((dx + 60) % 12) === 0) {
      g.box(x - 1, dy - 4, cz - 17, x + 1, dy - 2, cz + 17, darkIron, 'iron');
    }
  }

  return g;
}

/**
 * Walkable SurfaceSpan descriptors tracing the gentle catenary iron-grate tread deck.
 */
export function buildSurfaceSpans() {
  const spans = [];
  const segEdges = [-4.4, -3.0, -1.6, 0.0, 1.6, 3.0, 4.4];
  for (let i = 0; i < segEdges.length - 1; i += 1) {
    const x0 = segEdges[i];
    const x1 = segEdges[i + 1];
    const midDxVox = ((x0 + x1) * 0.5) / VOXEL_SIZE_METERS;
    const isPier = Math.abs(midDxVox) >= 58;
    const topYVox = isPier ? 22 : deckY(midDxVox);
    const topY = +(topYVox * VOXEL_SIZE_METERS + VOXEL_SIZE_METERS).toFixed(4);
    spans.push(Object.freeze({
      id: `span_${entryId}_${i}`,
      minX: x0,
      maxX: x1,
      minZ: -0.8,
      maxZ: 0.8,
      topY,
      bottomY: +(Math.max(0, topY - 0.3)).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: isPier ? 'ashlar' : 'iron',
    }));
  }
  return Object.freeze(spans);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  const pruneReport = g.pruneFloatingVoxels({ policy: 'ground' });
  const prunedCount = typeof pruneReport === 'number' ? pruneReport : (pruneReport?.pruned ?? 0);
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '卓尔黑曜银链吊桥',
  nameEn: 'Drow Obsidian Chain Span',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
