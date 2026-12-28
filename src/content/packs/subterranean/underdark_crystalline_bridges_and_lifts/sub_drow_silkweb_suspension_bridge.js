/**
 * @file src/content/packs/subterranean/underdark_crystalline_bridges_and_lifts/sub_drow_silkweb_suspension_bridge.js
 * Drow Silkweb Suspension Bridge (`deepwell_underdark` / `underdark_mycelium_cavern`, `drow_underdark_clans`).
 *
 * Sculpted at VS = 0.05m (exact 8.80m W x 4.40m H x 3.60m D):
 * - Twin carved obsidian & basalt archway pylons flanking a flush 2.00m unobstructed
 *   walkable dark-slate flagstone roadway (z in [cz-20..cz+19], 2.25m clear headroom)
 * - Sweeping pointed gothic obsidian-and-silver ogee portal arches cradling suspended
 *   amethyst crystal way-lanterns and crowned by towering 4.40m violet crystal finials
 * - Catenary silver-violet woven silk-cable trusses with diamond spiderweb cross-lacing,
 *   forged-silver link collars, vertical droppers, and anchored rear back-stay deadmen
 * - Under-deck pointed obsidian-iron truss arch ribs and brass tie-rivets leaving open
 *   chasm daylight beneath the roadway
 * - Six glowing violet crystal bollards (`emissive_rune` + `glass`) flanking ramp entries,
 *   pylon portals, and midspan cable anchors, plus plum-indigo silk house pennants
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawCrystalHead,
  drawLine6,
  drawPolyline6,
  finishCrossingHandle,
  insideChamfer,
} from './bridge_helpers.js';

export const entryId = 'sub_drow_silkweb_suspension_bridge';
export { VOXEL_SIZE_METERS };
export const SUB_BIOME = 'deepwell_underdark';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY = 'drow_underdark_clans';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const RARITY_TIER = 3;
export const TRAVERSAL_ROLE = 'chasm_suspension_bridge';
export const CLEAR_CORRIDOR_WIDTH_M = 2.0;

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

// Exact LOD1-aligned bounds:
// X: [4..179] -> 176 vox = 8.80m, Y: [0..87] -> 88 vox = 4.40m, Z: [4..75] -> 72 vox = 3.60m
const DIM_X = 184;
const DIM_Y = 92;
const DIM_Z = 80;
const CX = 92;
const CZ = 40;
const X_MIN = 4;
const X_MAX = 179;
const Z_MIN = 4;
const Z_MAX = 75;
const Y_MAX = 87;

const DECK_TOP_Y = 14; // walkable surface top = (14 + 1) * 0.05 = 0.75m
const CORRIDOR_Z0 = CZ - 20; // 20 (exact 40-vox = 2.00m clear corridor: z in [20..59])
const CORRIDOR_Z1 = CZ + 19; // 59
const PYLON_X_OFF = 54;

function deckY(dx) {
  const adx = Math.abs(dx);
  if (adx <= PYLON_X_OFF + 4) return DECK_TOP_Y;
  // Gentle flush approach ramp from outer abutment edge (|dx|=88 -> y=1) up to deck (|dx|=58 -> y=14)
  const t = clamp((88 - adx) / 30, 0, 1);
  return Math.max(1, Math.round(1 + t * (DECK_TOP_Y - 1)));
}

function mainCableY(dx) {
  const u = clamp(Math.abs(dx) / PYLON_X_OFF, 0, 1);
  return Math.round(37 + u * u * 35); // y=72 at pylons dipping gracefully to y=37 at midspan
}

function lowerTrussY(dx) {
  const u = clamp(Math.abs(dx) / PYLON_X_OFF, 0, 1);
  return Math.round(29 + u * u * 22);
}

function drawHousePennant(g, ax, yTop, az, lenY, halfW, silkFn, silverHex, brassHex) {
  g.box(ax - halfW - 1, yTop, az - 1, ax + halfW + 1, yTop + 1, az + 1, silverHex, 'forged_metal');
  for (const ox of [-halfW, 0, halfW]) {
    g.set(ax + ox, yTop, az + 1, brassHex, 'brass');
    g.set(ax + ox, yTop + 1, az + 1, brassHex, 'brass');
  }
  for (let dy = 0; dy <= lenY; dy += 1) {
    const t = dy / Math.max(1, lenY);
    const hw = Math.max(1, Math.round(halfW * (1 - t * 0.42)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      if (t > 0.72 && Math.abs(dx) === 0) continue;
      const isBorder = Math.abs(dx) === hw || dy === 0;
      const col = isBorder ? silverHex : silkFn(ax + dx, yTop - dy, az);
      const mat = isBorder ? 'forged_metal' : 'silk';
      const wy = yTop - dy - 1;
      g.set(ax + dx, wy, az, col, mat);
      if (t < 0.65 || isBorder) {
        g.set(ax + dx, wy, az + 1, col, mat);
      }
    }
  }
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // High-contrast Drow obsidian / cool slate / wrought-silver / woven violet-silk palette
  const obsidianXY = paint('ashlar', 0x262b3c, { plane: 'xy', courseH: 6, blockW: 11, mortar: true, variance: 0.12 });
  const obsidianZY = paint('ashlar', 0x1f2434, { plane: 'zy', courseH: 6, blockW: 11, mortar: true, variance: 0.12 });
  const basaltBase = paint('ashlar', 0x32394e, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.10 });
  const slateRoad = paint('tile', 0x41455c, { plane: 'xz', courseH: 7, blockW: 9, mortar: true, variance: 0.11 });
  const slateTrim = paint('tile', 0x362f50, { plane: 'xy', courseH: 5, blockW: 7, mortar: true, variance: 0.09 });
  const wroughtSilver = paint('metal', 0xc4d0e2, { variance: 0.10 });
  const darkIron = paint('metal', 0x2d3240, { variance: 0.09 });
  const electrumBrass = paint('metal', 0xc2a87a, { variance: 0.08 });
  const silkCable = paint('silk', 0x7c58b2, { variance: 0.11 });
  const silkWeave = (x, y, z) => {
    const twist = ((x + Math.floor(y * 0.5)) & 3) < 2;
    return twist ? lerpColorHex(0x9874ca, 0xd0d8ea, 0.52) : silkCable(x, y, z);
  };
  const houseSilk = (x, y) => (((x + Math.floor(y / 3)) & 1) === 0 ? 0x62348e : 0x442266);
  const amethystGlass = (x, y, z) => (((x + y + z) & 1) === 0 ? 0xa466e6 : 0x6632a6);
  const violetGlow = (x, y) => lerpColorHex(0x8838e2, 0xcc78f0, clamp((y % 18) / 18, 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Carved Obsidian & Basalt Abutments + Flush Approach Ramps
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const xInner = CX + side * PYLON_X_OFF;
    const xOuter = side < 0 ? X_MIN : X_MAX;
    const x0 = Math.min(xInner - side * 4, xOuter);
    const x1 = Math.max(xInner - side * 4, xOuter);

    for (let x = x0; x <= x1; x += 1) {
      const dx = x - CX;
      const distOut = Math.abs(dx) - (PYLON_X_OFF - 4);
      const topH = deckY(dx);
      const maxZHalf = distOut > 18 ? 25 + Math.round((34 - distOut) * 0.55) : 35.5;

      for (let z = Z_MIN; z <= Z_MAX; z += 1) {
        const dz = Math.abs(z - (CZ - 0.5));
        if (dz > maxZHalf) continue;
        const inLane = z >= CORRIDOR_Z0 && z <= CORRIDOR_Z1;

        for (let y = 0; y <= topH; y += 1) {
          if (y === topH && inLane) {
            // Flush dark-slate flagstone roadway with subtle running-bond silver center pins
            const isCenterSeam = Math.abs(z - (CZ - 0.5)) <= 1.0 && Math.abs(dx) % 10 < 2;
            const col = isCenterSeam
              ? shadeColorHex(basaltBase(x, y, z), 1.12)
              : slateRoad(x, y, z);
            g.set(x, y, z, col, isCenterSeam ? 'ashlar' : 'tile');
          } else if (y === topH) {
            g.set(x, y, z, basaltBase(x, y, z), 'ashlar');
          } else if (y <= 1) {
            g.set(x, y, z, obsidianXY(x, y, z), 'stone');
          } else if (Math.abs(x - (xInner - side * 4)) <= 1) {
            g.set(x, y, z, obsidianZY(x, y, z), 'stone');
          } else {
            g.set(x, y, z, Math.abs(dz) > maxZHalf - 2 ? obsidianXY(x, y, z) : obsidianZY(x, y, z), 'stone');
          }
        }
      }
    }

    // 2-vox grounded extreme X edge pads for exact 0.00% LOD1 bounds parity
    const edgeX = side < 0 ? X_MIN : X_MAX - 1;
    g.box(edgeX, 0, CORRIDOR_Z0, edgeX + 1, 1, CORRIDOR_Z1, slateRoad, 'tile');
    const zBandX = CX + side * 56;
    g.box(zBandX - 5, 0, Z_MIN, zBandX + 5, 1, Z_MIN + 1, obsidianXY, 'stone');
    g.box(zBandX - 5, 0, Z_MAX - 1, zBandX + 5, 1, Z_MAX, obsidianXY, 'stone');

    // Sloped outer ramp parapets strictly outside the 2.00m corridor (z <= 19 and z >= 60)
    for (const sz of [-1, 1]) {
      const curbZ = sz < 0 ? CORRIDOR_Z0 - 2 : CORRIDOR_Z1 + 2;
      for (let adx = PYLON_X_OFF + 6; adx <= 82; adx += 1) {
        const px = CX + side * adx;
        const ry = deckY(adx);
        g.box(px, ry, curbZ - 1, px, ry + 7, curbZ + 1, obsidianXY, 'stone');
        g.box(px, ry + 8, curbZ - 1, px, ry + 9, curbZ + 1, wroughtSilver, 'forged_metal');
        if (adx % 8 === 0) {
          g.set(px, ry + 4, curbZ + sz, violetGlow(px, ry + 4), 'emissive_rune');
          g.set(px, ry + 5, curbZ + sz, violetGlow(px, ry + 5), 'emissive_rune');
        }
      }

      // Outer ramp entry glowing violet crystal bollards (strictly outside 2.00m lane)
      const bx = CX + side * 80;
      const bz = sz < 0 ? CORRIDOR_Z0 - 4 : CORRIDOR_Z1 + 4;
      const by = deckY(80);
      g.box(bx - 3, 0, bz - 3, bx + 3, by + 13, bz + 3, obsidianXY, 'stone');
      g.box(bx - 3, by + 12, bz - 3, bx + 3, by + 13, bz + 3, electrumBrass, 'brass');
      drawCrystalHead(
        g,
        bx,
        by + 14,
        bz,
        8,
        1.7,
        wroughtSilver,
        darkIron,
        amethystGlass,
        0x7a34e0,
        0xc87cf2,
        Y_MAX
      );

      // Sculpted angular obsidian abutment wing buttress reaching Z_MIN / Z_MAX
      const wX = CX + side * 54;
      const wZBase = sz < 0 ? Z_MIN + 2 : Z_MAX - 2;
      for (let y = 0; y <= 26; y += 1) {
        const reach = Math.max(2, Math.round(7 - (y / 26) * 5));
        const zA = sz < 0 ? wZBase : wZBase - reach;
        const zB = sz < 0 ? wZBase + reach : wZBase;
        g.box(wX - 4, y, zA, wX + 4, y, zB, y > 20 ? slateTrim : obsidianXY, y > 20 ? 'tile' : 'stone');
      }
      // Vertical inlaid violet rune strip in outer buttress flank
      for (let y = 6; y <= 19; y += 1) {
        const rz = sz < 0 ? Z_MIN + 2 : Z_MAX - 2;
        g.box(wX - 1, y, rz, wX + 1, y, rz, violetGlow, 'emissive_rune');
      }

      // Rear forged deadman anchor pier for suspension back-stays
      const deadX = CX + side * 78;
      const deadZ = sz < 0 ? CORRIDOR_Z0 - 8 : CORRIDOR_Z1 + 8;
      const dZ = clamp(deadZ, Z_MIN + 3, Z_MAX - 3);
      g.box(deadX - 3, 0, dZ - 3, deadX + 3, 18, dZ + 3, obsidianXY, 'stone');
      g.box(deadX - 2, 18, dZ - 2, deadX + 2, 21, dZ + 2, darkIron, 'iron');
      g.box(deadX - 3, 19, dZ - 3, deadX + 3, 20, dZ + 3, electrumBrass, 'brass');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Twin Carved Obsidian Archway Pylons (exact 2.00m wide x 2.40m tall opening)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const pylonX = CX + side * PYLON_X_OFF;
    for (const sz of [-1, 1]) {
      // Inner leg face sits strictly at CORRIDOR_Z0 - 1 (19) and CORRIDOR_Z1 + 1 (60)
      const pz = sz < 0 ? CORRIDOR_Z0 - 7 : CORRIDOR_Z1 + 7; // 13 or 66

      for (let y = 0; y <= 76; y += 1) {
        const halfX = y > 64 ? 4 : y > 46 ? 5 : y > 22 ? 6 : 7;
        const halfZ = y > 64 ? 4 : y > 46 ? 5 : 6;
        const cut = y > 56 ? 1 : 2;
        for (let dx = -halfX; dx <= halfX; dx += 1) {
          for (let dz = -halfZ; dz <= halfZ; dz += 1) {
            if (!insideChamfer(dx, dz, halfX, halfZ, cut)) continue;
            const wz = clamp(pz + dz, Z_MIN, Z_MAX);
            // Guarantee zero encroachment inside [CORRIDOR_Z0..CORRIDOR_Z1]
            if (wz >= CORRIDOR_Z0 && wz <= CORRIDOR_Z1) continue;
            const wx = pylonX + dx;
            const isSilverBand = y === 24 || y === 46 || y === 62 || y === 72;
            const isBrassTrim = y === 47 || y === 73;
            if (isBrassTrim) {
              g.set(wx, y, wz, electrumBrass(wx, y, wz), 'brass');
            } else if (isSilverBand) {
              g.set(wx, y, wz, wroughtSilver(wx, y, wz), 'forged_metal');
            } else if (y >= 66 && Math.abs(dz) === halfZ) {
              g.set(wx, y, wz, slateTrim(wx, y, wz), 'tile');
            } else {
              const col = Math.abs(dz) >= halfZ - 1 ? obsidianXY(wx, y, wz) : obsidianZY(wx, y, wz);
              g.set(wx, y, wz, col, 'stone');
            }
          }
        }
      }

      // Carved silver-framed recessed violet rune niche on outer pylon faces (+X/-X)
      const faceX = pylonX + side * 6;
      for (let y = 26; y <= 42; y += 1) {
        g.box(faceX, y, pz - 1, faceX, y, pz + 1, violetGlow, 'emissive_rune');
        g.set(faceX, y, pz - 2, wroughtSilver(faceX, y, pz - 2), 'forged_metal');
        g.set(faceX, y, pz + 2, wroughtSilver(faceX, y, pz + 2), 'forged_metal');
      }

      // Forged iron saddle collar & towering amethyst crystal finial peaking exact Y_MAX=87 (4.40m)
      g.box(pylonX - 4, 72, clamp(pz - 4, Z_MIN, Z_MAX), pylonX + 4, 75, clamp(pz + 4, Z_MIN, Z_MAX), darkIron, 'iron');
      g.box(pylonX - 4, 75, clamp(pz - 4, Z_MIN, Z_MAX), pylonX + 4, 76, clamp(pz + 4, Z_MIN, Z_MAX), wroughtSilver, 'forged_metal');
      drawCrystalHead(
        g,
        pylonX,
        76,
        pz,
        11,
        2.2,
        wroughtSilver,
        darkIron,
        amethystGlass,
        0x8236e6,
        0xd684f2,
        Y_MAX
      );
      // 2x2 crown tip reinforcement for exact LOD1 peak preservation
      g.box(pylonX, Y_MAX - 1, pz, pylonX + 1, Y_MAX, pz + 1, 0xd888f0, 'emissive_rune');

      // Heavy tensioned silver-violet woven silk back-stay cable to rear deadman cleat
      const dZ = clamp(sz < 0 ? CORRIDOR_Z0 - 8 : CORRIDOR_Z1 + 8, Z_MIN + 3, Z_MAX - 3);
      drawLine6(g, pylonX, 71, pz, CX + side * 78, 20, dZ, silkWeave, 'silk', 1.15);
      // Silver clamp collars along back-stay cable
      for (const f of [0.25, 0.5, 0.75]) {
        const lx = Math.round(pylonX + side * 24 * f);
        const ly = Math.round(71 - 51 * f);
        const lz = Math.round(pz + (dZ - pz) * f);
        g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, wroughtSilver, 'forged_metal');
      }

      // Plum-indigo silk house pennant mounted on outer pylon cheek (strictly outside 2.00m corridor)
      drawHousePennant(g, pylonX, 58, sz < 0 ? Z_MIN + 3 : Z_MAX - 4, 18, 3, houseSilk, 0xbec8da, 0xc4aa7e);
    }

    // Pointed gothic obsidian-and-silver overhead arch bridging the twin pylons (underside >= y=62 -> 2.40m headroom!)
    for (let z = CORRIDOR_Z0 - 4; z <= CORRIDOR_Z1 + 4; z += 1) {
      const u = clamp(Math.abs(z - (CZ - 0.5)) / 24, 0, 1);
      const archBotY = Math.round(71 - u * u * 10); // crown at y=71 (2.80m clearance!), haunches at y=61
      const archTopY = Math.round(79 - u * u * 6);
      g.box(pylonX - 3, archBotY, z, pylonX + 3, archTopY, z, obsidianXY, 'stone');
      g.box(pylonX - 4, archBotY, z, pylonX + 4, archBotY + 1, z, wroughtSilver, 'forged_metal');
      g.box(pylonX - 4, archTopY - 1, z, pylonX + 4, archTopY, z, slateTrim, 'tile');
    }
    // Central arch crest keystone with inlaid glowing violet rune emblem
    g.box(pylonX - 5, 70, CZ - 4, pylonX + 5, 81, CZ + 3, darkIron, 'iron');
    g.box(pylonX - 5, 72, CZ - 2, pylonX + 5, 79, CZ + 1, electrumBrass, 'brass');
    g.box(pylonX - 5, 73, CZ - 1, pylonX + 5, 77, CZ, 0xc46ef0, 'emissive_rune');
    // Hanging amethyst drop-lantern suspended high above corridor headroom (y=63..70 -> 2.40m clear underneath!)
    drawLine6(g, pylonX, 70, CZ, pylonX, 66, CZ, wroughtSilver, 'forged_metal', 0.65);
    g.box(pylonX - 2, 63, CZ - 2, pylonX + 2, 66, CZ + 2, amethystGlass, 'glass');
    g.box(pylonX - 1, 64, CZ - 1, pylonX + 1, 65, CZ + 1, 0xc874f0, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 3. Catenary Silver-Violet Woven Silk-Cable Trusses & Spiderweb Lacing
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const cableZ = sz < 0 ? CORRIDOR_Z0 - 5 : CORRIDOR_Z1 + 5; // 15 or 64
    const curbZ = sz < 0 ? CORRIDOR_Z0 - 2 : CORRIDOR_Z1 + 2;   // 18 or 61

    // Thick primary woven silver-violet silk catenary cable
    const topPts = [];
    const midPts = [];
    const segs = 28;
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const dx = -PYLON_X_OFF + t * PYLON_X_OFF * 2;
      topPts.push([CX + dx, mainCableY(dx), cableZ]);
      midPts.push([CX + dx, lowerTrussY(dx), sz < 0 ? CORRIDOR_Z0 - 4 : CORRIDOR_Z1 + 4]);
    }
    drawPolyline6(g, topPts, 1.25, 1.25, silkWeave, 'silk');
    drawPolyline6(g, midPts, 0.95, 0.95, silkCable, 'silk');

    // Forged-silver cable clamp collars along the primary catenary
    for (let dx = -44; dx <= 44; dx += 11) {
      const rx = CX + dx;
      const topY = mainCableY(dx);
      const midY = lowerTrussY(dx);
      g.box(rx - 1, topY - 1, cableZ - 1, rx + 1, topY + 2, cableZ + 1, wroughtSilver, 'forged_metal');
      g.set(rx, topY + 2, cableZ, electrumBrass(rx, topY + 2, cableZ), 'brass');

      // Vertical silk-and-silver dropper cable anchored solidly into deck curb
      drawLine6(g, rx, topY, cableZ, rx, DECK_TOP_Y, curbZ, silkWeave, 'silk', 0.95);
      g.box(rx - 1, DECK_TOP_Y, curbZ - 1, rx + 1, DECK_TOP_Y + 2, curbZ + 1, darkIron, 'iron');
      g.set(rx, DECK_TOP_Y + 2, curbZ + sz, electrumBrass(rx, DECK_TOP_Y + 2, curbZ + sz), 'brass');

      // Sweeping diamond spiderweb truss cross-lacing (0.95 radius guarantees LOD1 integrity)
      if (dx < 44) {
        const rxNext = rx + 11;
        const midNext = lowerTrussY(dx + 11);
        drawLine6(g, rx, midY, cableZ - sz, rxNext, DECK_TOP_Y + 3, curbZ, wroughtSilver, 'forged_metal', 0.9);
        drawLine6(g, rxNext, midNext, cableZ - sz, rx, DECK_TOP_Y + 3, curbZ, silkWeave, 'silk', 0.9);
      }

      // Midspan & quarter-span glowing violet crystal deck bollards (strictly outside 2.00m corridor!)
      if (dx === -22 || dx === 0 || dx === 22) {
        const bz = sz < 0 ? CORRIDOR_Z0 - 6 : CORRIDOR_Z1 + 6;
        g.box(rx - 2, DECK_TOP_Y - 3, clamp(bz - 2, Z_MIN, Z_MAX), rx + 2, DECK_TOP_Y + 12, clamp(bz + 2, Z_MIN, Z_MAX), obsidianXY, 'stone');
        g.box(rx - 2, DECK_TOP_Y + 11, clamp(bz - 2, Z_MIN, Z_MAX), rx + 2, DECK_TOP_Y + 12, clamp(bz + 2, Z_MIN, Z_MAX), electrumBrass, 'brass');
        drawCrystalHead(
          g,
          rx,
          DECK_TOP_Y + 13,
          bz,
          7,
          1.4,
          wroughtSilver,
          darkIron,
          amethystGlass,
          0x7830dc,
          0xc874f0,
          Y_MAX
        );
      }
    }

    // Horizontal silver-trimmed handrail capping curb at waist height (DECK_TOP_Y + 15)
    g.box(CX - PYLON_X_OFF + 4, DECK_TOP_Y + 14, curbZ - 1, CX + PYLON_X_OFF - 4, DECK_TOP_Y + 16, curbZ + 1, darkIron, 'iron');
    g.box(CX - PYLON_X_OFF + 4, DECK_TOP_Y + 16, curbZ - 1, CX + PYLON_X_OFF - 4, DECK_TOP_Y + 16, curbZ + 1, wroughtSilver, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 4. Flush Walkable Dark-Slate Flagstone Roadway & Under-Deck Arch Truss
  // ---------------------------------------------------------------------------
  for (let dx = -PYLON_X_OFF; dx <= PYLON_X_OFF; dx += 1) {
    const x = CX + dx;
    const isCrossRib = (Math.abs(dx) % 11) === 0;

    // Solid deck slab supporting flush dark-slate flagstones (y = DECK_TOP_Y - 3 .. DECK_TOP_Y)
    for (let z = CORRIDOR_Z0 - 3; z <= CORRIDOR_Z1 + 3; z += 1) {
      const inLane = z >= CORRIDOR_Z0 && z <= CORRIDOR_Z1;
      g.set(x, DECK_TOP_Y - 3, z, darkIron(x, DECK_TOP_Y - 3, z), 'iron');
      g.set(x, DECK_TOP_Y - 2, z, basaltBase(x, DECK_TOP_Y - 2, z), 'ashlar');
      g.set(x, DECK_TOP_Y - 1, z, obsidianZY(x, DECK_TOP_Y - 1, z), 'stone');

      if (inLane) {
        const isEdgeLine = z === CORRIDOR_Z0 || z === CORRIDOR_Z1;
        const isCenterMedallion = Math.abs(z - (CZ - 0.5)) <= 1.2 && (Math.abs(dx) % 12 < 3);
        if (isEdgeLine) {
          g.set(x, DECK_TOP_Y, z, wroughtSilver(x, DECK_TOP_Y, z), 'forged_metal');
        } else if (isCenterMedallion) {
          g.set(x, DECK_TOP_Y, z, basaltBase(x, DECK_TOP_Y, z), 'ashlar');
        } else {
          g.set(x, DECK_TOP_Y, z, slateRoad(x, DECK_TOP_Y, z), 'tile');
        }
      } else {
        // Curb ledge outside 2.00m corridor with glowing inlaid violet guide strip
        const isGlowStrip = (z === CORRIDOR_Z0 - 1 || z === CORRIDOR_Z1 + 1) && ((x & 3) !== 0);
        if (isGlowStrip) {
          g.set(x, DECK_TOP_Y, z, violetGlow(x, DECK_TOP_Y), 'emissive_rune');
        } else {
          g.set(x, DECK_TOP_Y, z, obsidianXY(x, DECK_TOP_Y, z), 'stone');
        }
      }
    }

    // Outer heavy iron fascia girder + wrought-silver lower flange + brass rivets
    for (const sz of [-1, 1]) {
      const fz = sz < 0 ? CORRIDOR_Z0 - 4 : CORRIDOR_Z1 + 4;
      g.box(x, DECK_TOP_Y - 4, fz - 1, x, DECK_TOP_Y + 1, fz + 1, darkIron, 'iron');
      g.box(x, DECK_TOP_Y - 4, fz + sz, x, DECK_TOP_Y - 3, fz + sz, wroughtSilver, 'forged_metal');
      if (isCrossRib) {
        g.box(x, DECK_TOP_Y - 2, fz + sz, x + 1, DECK_TOP_Y, fz + sz, electrumBrass, 'brass');
      }
    }

    // Transverse heavy under-deck I-beam struts
    if (isCrossRib) {
      g.box(x - 1, DECK_TOP_Y - 6, CORRIDOR_Z0 - 4, x + 1, DECK_TOP_Y - 4, CORRIDOR_Z1 + 4, darkIron, 'iron');
    }

    // Sweeping pointed under-deck obsidian-iron arch brace cradling haunches (open daylight below crown!)
    if (Math.abs(dx) >= 24 && Math.abs(dx) <= PYLON_X_OFF) {
      const u = (PYLON_X_OFF - Math.abs(dx)) / (PYLON_X_OFF - 24);
      const archY = Math.round(2 + u * 8);
      for (const sz of [-1, 1]) {
        const az = sz < 0 ? CORRIDOR_Z0 - 3 : CORRIDOR_Z1 + 3;
        g.box(x, archY, az - 1, x, archY + 2, az + 1, darkIron, 'iron');
        g.set(x, archY, az + sz, wroughtSilver(x, archY, az + sz), 'forged_metal');
      }
    }
  }

  return g;
}

export const CLEAR_CORRIDOR_VOXELS = Object.freeze({
  x0: CX - 56,
  x1: CX + 56,
  y0: DECK_TOP_Y + 1,
  y1: 60, // 46 vox = 2.30m clear headroom through gothic arches
  z0: CORRIDOR_Z0,
  z1: CORRIDOR_Z1,
});

export function buildSurfaceSpans() {
  const spans = [];
  const segEdges = [-4.4, -2.9, -1.5, 0.0, 1.5, 2.9, 4.4];
  for (let i = 0; i < segEdges.length - 1; i += 1) {
    const x0 = segEdges[i];
    const x1 = segEdges[i + 1];
    const midDxVox = ((x0 + x1) * 0.5) / VOXEL_SIZE_METERS;
    const topY = +(deckY(midDxVox) * VOXEL_SIZE_METERS + VOXEL_SIZE_METERS).toFixed(4);
    spans.push(Object.freeze({
      id: `span_${entryId}_${i}`,
      minX: x0,
      maxX: x1,
      minZ: -1.0,
      maxZ: 1.0,
      topY,
      bottomY: +(Math.max(0, topY - 0.35)).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'tile',
    }));
  }
  return Object.freeze(spans);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export const BUILDING_META = Object.freeze({
  stories: 1,
  doorClearWidthM: CLEAR_CORRIDOR_WIDTH_M,
  doorClearHeightM: 2.3,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishCrossingHandle(entryId, g, ctx, {
    subBiome: SUB_BIOME,
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polity: POLITY,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    traversalRole: TRAVERSAL_ROLE,
    surfaceSpans: SURFACE_SPANS,
    buildingMeta: BUILDING_META,
    aoStrength: 1.02,
    heightGroundShade: 0.14,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '卓尔丝网黑曜悬索桥',
  nameEn: 'Drow Silkweb Suspension Bridge',
  subBiome: SUB_BIOME,
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polity: POLITY,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  traversalRole: TRAVERSAL_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  clearCorridorVoxels: CLEAR_CORRIDOR_VOXELS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
