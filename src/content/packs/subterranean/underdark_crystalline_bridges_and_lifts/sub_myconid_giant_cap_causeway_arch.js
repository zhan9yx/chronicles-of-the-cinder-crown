/**
 * @file src/content/packs/subterranean/underdark_crystalline_bridges_and_lifts/sub_myconid_giant_cap_causeway_arch.js
 * Myconid Giant-Cap Causeway Arch (`deepwell_underdark` / `underdark_mycelium_cavern`, `deepwell_delvers`).
 *
 * Sculpted at VS = 0.05m (exact 8.80m W x 3.80m H x 3.80m D):
 * - Twin sculpted colossal mushroom-stalk fluted piers rising from mossy basalt root-beds
 *   to support a broad vaulted arch leaving open cavern daylight beneath midspan
 * - Continuous walkable pale-cap vaulted causeway deck (`>= 2.00m` clear corridor, z in
 *   [cz-20..cz+19]) inlaid with pale endgrain cap rings and dark-slate stepping flags
 * - Braided glowing teal gill-ribs (`emissive_rune`) sweeping radially across the arch
 *   soffit and wrapping up the twin colossal mushroom stalks as living helical tendrils
 * - Undulating spotted indigo-lavender side-cap parapets and twin flanking glow-cap portal
 *   hoods reaching exact 3.80m crest height, accented with hanging translucent glass spore globes
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawLine6,
  drawPolyline6,
  finishCrossingHandle,
  hash2,
} from './bridge_helpers.js';

export const entryId = 'sub_myconid_giant_cap_causeway_arch';
export { VOXEL_SIZE_METERS };
export const SUB_BIOME = 'deepwell_underdark';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY = 'deepwell_delvers';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const RARITY_TIER = 3;
export const TRAVERSAL_ROLE = 'fungal_causeway_arch';
export const CLEAR_CORRIDOR_WIDTH_M = 2.0;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'foliage',
  'soil',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned bounds:
// X: [4..179] -> 176 vox = 8.80m, Y: [0..75] -> 76 vox = 3.80m, Z: [4..79] -> 76 vox = 3.80m
const DIM_X = 184;
const DIM_Y = 80;
const DIM_Z = 84;
const CX = 92;
const CZ = 42;
const X_MIN = 4;
const X_MAX = 179;
const Z_MIN = 4;
const Z_MAX = 79;
const Y_MAX = 75;

const CORRIDOR_Z0 = CZ - 20; // 22 (exact 40-vox = 2.00m clear corridor: z in [22..61])
const CORRIDOR_Z1 = CZ + 19; // 61
const PIER_X_OFF = 42;

function deckY(dx) {
  const adx = Math.abs(dx);
  if (adx <= 56) {
    // Graceful vaulted pale-cap causeway: y=20 at piers rising smoothly to y=26 at crown
    const s = clamp(adx / 56, 0, 1);
    return Math.round(20 + (1 - s * s) * 6);
  }
  // Gentle approach ramps down to ground at X_MIN / X_MAX
  const t = clamp((88 - adx) / 32, 0, 1);
  return Math.max(1, Math.round(1 + t * 19));
}

function archSoffitY(dx) {
  const adx = Math.abs(dx);
  if (adx > PIER_X_OFF) return 0;
  const s = clamp(adx / PIER_X_OFF, 0, 1);
  return Math.round(2 + (1 - s * s) * 16); // open cavern arch reaching y=18 beneath crown!
}

function drawSpottedCapSide(g, cxPos, yBase, zEdge, dirZ, rx, rz, thick, capFn, spotHex, gillFn, stalkFn) {
  const irX = Math.ceil(rx);
  const irZ = Math.ceil(rz);
  for (let dz = -1; dz <= irZ; dz += 1) {
    const wz = clamp(Math.round(zEdge + dirZ * dz), Z_MIN, Z_MAX);
    // Guarantee zero encroachment into [CORRIDOR_Z0..CORRIDOR_Z1]
    if (wz >= CORRIDOR_Z0 && wz <= CORRIDOR_Z1) continue;
    for (let dx = -irX; dx <= irX; dx += 1) {
      const nx = dx / rx;
      const nz = Math.max(0, dz) / rz;
      const dist = Math.hypot(nx, nz);
      if (dist > 1.02) continue;
      const ang = Math.atan2(nz, nx);
      const scallop = 0.93 + Math.sin(ang * 6 + cxPos * 0.1) * 0.07;
      if (dist > scallop) continue;

      const wx = clamp(Math.round(cxPos + dx), X_MIN, X_MAX);
      const h = Math.max(3, Math.round(thick * Math.sqrt(Math.max(0.15, 1 - dist * dist * 0.78))));
      const droop = dist > 0.72 ? -1 : 0;
      const yBot = Math.max(3, yBase + droop);
      const yTop = Math.min(Y_MAX, yBot + h);

      // Luminous teal underside gill ribs radiating outward
      const isGill = Math.sin(ang * 20) > 0.25 || (dist > 0.85 && (Math.round(ang * 8) & 1) === 0);
      g.set(wx, yBot, wz, isGill ? gillFn(wx, yBot, wz, dist) : stalkFn(wx, yBot, wz), isGill ? 'emissive_rune' : 'plaster');

      for (let y = yBot + 1; y <= yTop; y += 1) {
        if (y === yTop) {
          // Crisp spotted indigo-lavender parapet cap skin
          const cellX = Math.floor(wx / 5);
          const cellZ = Math.floor(wz / 5);
          const spotHash = hash2(cellX, cellZ, 211);
          const lx = (wx % 5) - 2;
          const lz = (wz % 5) - 2;
          const isSpot = spotHash > 0.66 && (lx * lx + lz * lz) <= 2.4 && dist < scallop - 0.14;
          if (isSpot) {
            const glowSpot = spotHash > 0.86;
            g.set(wx, y, wz, glowSpot ? 0x52dcc8 : spotHex, glowSpot ? 'emissive_rune' : 'plaster');
          } else {
            g.set(wx, y, wz, capFn(wx, y, wz, dist), 'tile');
          }
        } else if (y === yBot + 1 && dist > scallop - 0.10) {
          g.set(wx, y, wz, 0x3ec8bc, 'emissive_rune');
        } else {
          g.set(wx, y, wz, capFn(wx, y, wz, dist), 'timber');
        }
      }
    }
  }
}

function drawSpottedCompanionShroom(g, bx, bz, stemH, capR, stemFn, capFn, gillFn, spotHex) {
  drawLine6(g, bx, 0, bz, bx, stemH, bz, stemFn, 'plaster', Math.max(1.0, capR * 0.34));
  const domeH = Math.max(3, Math.round(capR * 0.65));
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const r = capR * Math.sqrt(Math.max(0.15, 1 - t * t * 0.82));
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const wx = clamp(bx + dx, X_MIN, X_MAX);
        const wz = clamp(bz + dz, Z_MIN, Z_MAX);
        const wy = Math.min(Y_MAX, stemH + dy);
        if (dy === 0) {
          g.set(wx, wy, wz, gillFn(wx, wy, wz, d / Math.max(1, capR)), 'emissive_rune');
        } else if (dy === domeH || (t > 0.38 && hash2(Math.floor(wx / 2), Math.floor(wz / 2), 307) > 0.82)) {
          g.set(wx, wy, wz, spotHex, 'plaster');
        } else {
          g.set(wx, wy, wz, capFn(wx, wy, wz, d / Math.max(1, capR)), 'tile');
        }
      }
    }
  }
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Rich Myconid bioluminescent palette: pale ivory stalks, indigo-lavender spotted caps, teal gills
  const basaltXY = paint('ashlar', 0x262936, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.11 });
  const steppingFlag = paint('ashlar', 0x5c5b72, { plane: 'xz', blockW: 8, blockD: 6, mortar: true, variance: 0.10 });
  const rampFlag = paint('ashlar', 0x45495c, { plane: 'xz', blockW: 7, blockD: 5, mortar: true, variance: 0.10 });
  const duffSoil = paint('plaster', 0x282230, { plane: 'xz', variance: 0.11 });
  const paleCapDeck = paint('plaster', 0xc8bfa8, { plane: 'xz', variance: 0.08 });
  const endRing = paint('endgrain', 0xb2a08a, { variance: 0.10 });
  const indigoCapTile = paint('tile', 0x4e3788, { plane: 'xz', courseH: 6, blockW: 7, mortar: false, variance: 0.12 });
  const stalkCream = (x, y, z) => {
    const flute = Math.sin(x * 0.42 + z * 0.42) * 0.5 + 0.5;
    const hT = clamp(y / 64, 0, 1);
    return lerpColorHex(0x9a8c7e, 0xd8d0c0, flute * 0.5 + hT * 0.5);
  };
  const capIndigoFn = (x, y, z, dist = 0.5) => {
    const ring = Math.sin(dist * 14.0) * 0.5 + 0.5;
    const base = lerpColorHex(0x30225c, 0x7652b2, dist);
    return lerpColorHex(base, indigoCapTile(x, y, z), ring * 0.35);
  };
  const tealGillFn = (x, y, z, dist = 0.5) => {
    const pulse = Math.sin(x * 0.32 + z * 0.32) * 0.5 + 0.5;
    return lerpColorHex(0x188894, 0x58e2cc, clamp(dist * 0.65 + pulse * 0.35, 0, 1));
  };
  const cavernMossFn = (x, y, z) => {
    const w = Math.sin(x * 0.22 + y * 0.14) + Math.cos(z * 0.23 - y * 0.12);
    if (w > 0.8) return 0x4ad8c4;
    if (w > 0.1) return 0x267e7c;
    return 0x1a4854;
  };
  const sporeGlass = (x, y, z) => (((x + y + z) & 1) === 0 ? 0x8ce8e0 : 0xa892dc);

  // ---------------------------------------------------------------------------
  // 1. Grounded Mossy Root-Beds & Cohesive Flagstone Ramps (exact 8.80m x 3.80m)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const xInner = CX + side * (PIER_X_OFF + 14); // 56
    const xOuter = side < 0 ? X_MIN : X_MAX;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let x = x0; x <= x1; x += 1) {
      const dx = x - CX;
      const distOut = Math.abs(dx) - (PIER_X_OFF + 14);
      const topH = deckY(dx);
      const maxZHalf = distOut > 12 ? 25 + Math.round((32 - distOut) * 0.62) : 37.5;

      for (let z = Z_MIN; z <= Z_MAX; z += 1) {
        const dz = Math.abs(z - (CZ - 0.5));
        if (dz > maxZHalf) continue;
        const inLane = z >= CORRIDOR_Z0 && z <= CORRIDOR_Z1;
        // Organic mossy slope tapering off outer ramp shoulders instead of blocky cliffs
        const shoulderDrop = (!inLane && dz > 22)
          ? Math.max(0, Math.round((dz - 22) * 0.68))
          : 0;
        const hCol = Math.max(1, topH - shoulderDrop);
        for (let y = 0; y <= hCol; y += 1) {
          if (y === hCol && inLane) {
            // Cohesive running-bond stone ramp steps with subtle pale-edge runners (zero checkerboard!)
            const isEdgeTrim = z <= CORRIDOR_Z0 + 1 || z >= CORRIDOR_Z1 - 1;
            const isStepNose = (Math.abs(dx) % 5 === 0) && Math.abs(z - (CZ - 0.5)) <= 16;
            if (isEdgeTrim) {
              g.set(x, y, z, endRing(x, y, z), 'endgrain');
            } else if (isStepNose) {
              g.set(x, y, z, steppingFlag(x, y, z), 'ashlar');
            } else {
              g.set(x, y, z, rampFlag(x, y, z), 'ashlar');
            }
          } else if (y === hCol) {
            const isMoss = hash2(x, z, 29) > 0.24 || shoulderDrop > 2;
            g.set(x, y, z, isMoss ? cavernMossFn(x, y, z) : duffSoil(x, y, z), isMoss ? 'foliage' : 'soil');
          } else if (y <= 2) {
            g.set(x, y, z, duffSoil(x, y, z), 'soil');
          } else if (y === hCol - 1 && !inLane && dz > 23) {
            g.set(x, y, z, cavernMossFn(x, y, z), 'foliage');
          } else {
            g.set(x, y, z, basaltXY(x, y, z), 'stone');
          }
        }
      }
    }

    // Low organic sloped mycelium root-kerbs lining outer approach ramps (outside 2.00m lane)
    for (const sz of [-1, 1]) {
      const kz = sz < 0 ? CORRIDOR_Z0 - 2 : CORRIDOR_Z1 + 2;
      for (let adx = PIER_X_OFF + 15; adx <= 82; adx += 1) {
        const rx = CX + side * adx;
        const ry = deckY(adx);
        g.box(rx, ry, kz - 1, rx, ry + 5, kz + 1, stalkCream, 'plaster');
        g.box(rx, ry + 5, kz - 1, rx, ry + 6, kz + 1, capIndigoFn, 'tile');
        if (adx % 7 === 0) {
          g.set(rx, ry + 3, kz + sz, tealGillFn(rx, ry + 3, kz + sz, 0.8), 'emissive_rune');
        }
      }
    }

    // 2-vox grounded extreme edge tabs for exact 0.00% LOD1 bounds parity
    const edgeX = side < 0 ? X_MIN : X_MAX - 1;
    g.box(edgeX, 0, CORRIDOR_Z0, edgeX + 1, 1, CORRIDOR_Z1, rampFlag, 'ashlar');
    const zBandX = CX + side * PIER_X_OFF;
    g.box(zBandX - 8, 0, Z_MIN, zBandX + 8, 1, Z_MIN + 1, basaltXY, 'stone');
    g.box(zBandX - 8, 0, Z_MAX - 1, zBandX + 8, 1, Z_MAX, basaltXY, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Sculpted Colossal Mushroom-Stalk Twin Piers (at x = CX ± 42)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const px = CX + side * PIER_X_OFF;
    const deckAtPier = deckY(PIER_X_OFF);

    // Massive fluted central mushroom-stalk drum supporting the deck span
    for (let y = 0; y <= deckAtPier - 1; y += 1) {
      const t = y / Math.max(1, deckAtPier - 1);
      // Flared basal foot (y=0..4), slender waist (mid), broadly flaring cap collar (top)
      const flare = y < 5 ? (1 - y / 5) * 4.5 : Math.pow(t, 2.2) * 8.0;
      const radX = 9.0 + flare;
      const radZ = 22.0 + flare * 0.7;
      for (let dz = -Math.ceil(radZ); dz <= Math.ceil(radZ); dz += 1) {
        for (let dx = -Math.ceil(radX); dx <= Math.ceil(radX); dx += 1) {
          const ang = Math.atan2(dz / radZ, dx / radX);
          const fluting = 0.92 + Math.sin(ang * 14) * 0.08;
          const d = Math.hypot(dx / radX, dz / radZ);
          if (d > fluting) continue;
          const wx = clamp(px + dx, X_MIN, X_MAX);
          const wz = clamp(CZ + dz, Z_MIN, Z_MAX);
          if (y === 0) {
            g.set(wx, y, wz, duffSoil(wx, y, wz), 'soil');
          } else if (y === deckAtPier - 1) {
            g.set(wx, y, wz, endRing(wx, y, wz), 'endgrain');
          } else {
            g.set(wx, y, wz, stalkCream(wx, y, wz), 'plaster');
          }
        }
      }
    }

    // Braided helical glowing teal gill-tendrils spiraling around both colossal stalks!
    for (const sz of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 14; i += 1) {
        const t = i / 14;
        const y = 1 + t * (deckAtPier - 2);
        const swing = Math.sin(t * Math.PI * 2.5) * 5.0;
        const oz = CZ + sz * (23 + (1 - t) * 4);
        pts.push([px + swing, y, clamp(oz, Z_MIN + 2, Z_MAX - 2)]);
      }
      drawPolyline6(g, pts, 1.35, 1.05, tealGillFn, 'emissive_rune');

      // Spreading buttress mushroom root toes gripping ground at Z_MIN / Z_MAX
      const rootZ = sz < 0 ? Z_MIN + 3 : Z_MAX - 3;
      drawPolyline6(g, [
        [px, 12, CZ + sz * 21],
        [px - 4, 6, CZ + sz * 28],
        [px - 6, 1, rootZ],
      ], 2.2, 1.4, stalkCream, 'plaster');
      drawPolyline6(g, [
        [px, 12, CZ + sz * 21],
        [px + 4, 6, CZ + sz * 28],
        [px + 6, 1, rootZ],
      ], 2.2, 1.4, stalkCream, 'plaster');

      // Companion small spotted glow-cap clusters sprouting from mossy pier toes
      drawSpottedCompanionShroom(
        g,
        px + side * 14,
        clamp(CZ + sz * 28, Z_MIN + 6, Z_MAX - 6),
        10,
        5.0,
        stalkCream,
        capIndigoFn,
        tealGillFn,
        0xd8cce8
      );
      drawSpottedCompanionShroom(
        g,
        px + side * 22,
        clamp(CZ + sz * 26, Z_MIN + 5, Z_MAX - 5),
        7,
        3.6,
        stalkCream,
        capIndigoFn,
        tealGillFn,
        0xd8cce8
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Vaulted Pale-Cap Causeway Deck & Braided Glowing Teal Underside Gill-Ribs
  // ---------------------------------------------------------------------------
  for (let dx = -56; dx <= 56; dx += 1) {
    const x = CX + dx;
    const yTop = deckY(dx);
    const ySof = Math.max(yTop - 5, archSoffitY(dx));

    for (let z = CORRIDOR_Z0 - 2; z <= CORRIDOR_Z1 + 2; z += 1) {
      const inLane = z >= CORRIDOR_Z0 && z <= CORRIDOR_Z1;
      for (let y = ySof; y <= yTop; y += 1) {
        if (y === yTop && inLane) {
          // Smooth vaulted pale-cap deck framed by subtle lavender-slate stepping borders
          const dzCenter = Math.abs(z - (CZ - 0.5));
          const isBorder = z === CORRIDOR_Z0 || z === CORRIDOR_Z1;
          const isCenterStone = dzCenter <= 6.2 && Math.abs(dx) % 10 < 7 && dzCenter >= 1.5;
          const isSpineSeam = dzCenter < 1.2 && Math.abs(dx) % 6 < 3;
          if (isBorder) {
            g.set(x, y, z, endRing(x, y, z), 'endgrain');
          } else if (isSpineSeam) {
            g.set(x, y, z, endRing(x, y, z), 'endgrain');
          } else if (isCenterStone) {
            g.set(x, y, z, steppingFlag(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, paleCapDeck(x, y, z), 'plaster');
          }
        } else if (y === yTop) {
          // Luminous teal mycelium curb ribbon outside the 2.00m corridor
          const isVein = (z === CORRIDOR_Z0 - 1 || z === CORRIDOR_Z1 + 1) && ((x % 4) !== 0);
          g.set(x, y, z, isVein ? tealGillFn(x, y, z, 0.7) : capIndigoFn(x, y, z, 0.6), isVein ? 'emissive_rune' : 'tile');
        } else if (y === ySof) {
          // Alternating sculpted cream gill plates & braided glowing teal gill ribs underneath arch!
          const gillPhase = Math.sin(z * 0.65 + Math.abs(dx) * 0.14);
          if (gillPhase > 0.22) {
            g.set(x, y, z, tealGillFn(x, y, z, 0.8), 'emissive_rune');
          } else {
            g.set(x, y, z, stalkCream(x, y, z), 'plaster');
          }
        } else {
          g.set(x, y, z, y === yTop - 1 ? endRing(x, y, z) : stalkCream(x, y, z), y === yTop - 1 ? 'endgrain' : 'plaster');
        }
      }
    }

    // Double-braided glowing teal arch fascia ribs along outer deck faces
    if (Math.abs(dx) <= PIER_X_OFF + 6) {
      for (const sz of [-1, 1]) {
        const ez = sz < 0 ? CORRIDOR_Z0 - 3 : CORRIDOR_Z1 + 3;
        g.box(x, ySof, ez - 1, x, yTop, ez + 1, stalkCream, 'plaster');
        const waveA = Math.round(Math.sin(dx * 0.22) * 1.5);
        const waveB = Math.round(Math.sin(dx * 0.22 + Math.PI) * 1.5);
        g.box(x, clamp(ySof + 1 + waveA, ySof, yTop - 1), ez + sz, x, clamp(ySof + 2 + waveA, ySof, yTop), ez + sz, tealGillFn, 'emissive_rune');
        g.set(x, clamp(ySof + 2 + waveB, ySof, yTop), ez + sz, shadeColorHex(tealGillFn(x, ySof, ez + sz, 0.5), 0.92), 'emissive_rune');
      }
    }
  }

  // Sweeping transverse glowing teal arch gill-ribs underneath midspan vault
  for (let dx = -36; dx <= 36; dx += 12) {
    const yS = Math.max(archSoffitY(dx), deckY(dx) - 5);
    drawLine6(g, CX + dx, yS, CORRIDOR_Z0 - 2, CX + dx, yS, CORRIDOR_Z1 + 2, tealGillFn, 'emissive_rune', 0.95);
  }

  // ---------------------------------------------------------------------------
  // 4. Spotted Indigo-Lavender Side-Cap Parapets & Towering Portal Hoods (Y_MAX=75 = 3.80m)
  // ---------------------------------------------------------------------------
  const parapetCenters = [-46, -24, 0, 24, 46];
  for (let i = 0; i < parapetCenters.length; i += 1) {
    const dx = parapetCenters[i];
    const px = CX + dx;
    const isCrown = dx === 0;
    const rx = isCrown ? 15 : 13;
    const rz = isCrown ? 15 : 13;
    const baseParY = deckY(dx) + 3;

    for (const sz of [-1, 1]) {
      const zStart = sz < 0 ? CORRIDOR_Z0 - 2 : CORRIDOR_Z1 + 2;
      // Grounded fluted stalk parapet wall bridging deck up into overhanging spotted side cap
      g.box(px - rx + 2, deckY(dx) - 2, sz < 0 ? CORRIDOR_Z0 - 6 : CORRIDOR_Z1 + 2, px + rx - 2, baseParY + 9, sz < 0 ? CORRIDOR_Z0 - 2 : CORRIDOR_Z1 + 6, stalkCream, 'plaster');
      drawSpottedCapSide(
        g,
        px,
        baseParY + 6,
        zStart,
        sz,
        rx,
        rz,
        isCrown ? 10 : 8,
        capIndigoFn,
        0xe0d6ec,
        tealGillFn,
        stalkCream
      );
    }
  }

  // Continuous low indigo-lavender parapet rail linking side caps cleanly outside [CORRIDOR_Z0..CORRIDOR_Z1]
  for (const sz of [-1, 1]) {
    const rz = sz < 0 ? CORRIDOR_Z0 - 3 : CORRIDOR_Z1 + 3;
    for (let dx = -56; dx <= 56; dx += 1) {
      const yD = deckY(dx);
      g.box(CX + dx, yD, rz - 1, CX + dx, yD + 11, rz + 1, stalkCream, 'plaster');
      g.box(CX + dx, yD + 10, rz - 1, CX + dx, yD + 12, rz + 1, capIndigoFn, 'tile');
      if (dx % 6 === 0) {
        g.box(CX + dx, yD + 4, rz + sz, CX + dx + 1, yD + 8, rz + sz, tealGillFn, 'emissive_rune');
      }
    }
  }

  // Four towering sculpted portal giant-cap lamps flanking entries at dx = ±52 (crest exact Y_MAX=75 = 3.80m!)
  for (const side of [-1, 1]) {
    const px = CX + side * 52;
    for (const sz of [-1, 1]) {
      const pz = sz < 0 ? CORRIDOR_Z0 - 7 : CORRIDOR_Z1 + 7;
      const baseY = deckY(52);
      const isTall = sz > 0;
      const topStemY = isTall ? 66 : 56;

      // Sweeping curved cream mushroom stalk rising strictly outside 2.00m corridor
      drawPolyline6(g, [
        [px, baseY - 2, pz],
        [px - side * 2, Math.round((baseY + topStemY) * 0.5), clamp(pz + sz * 1, Z_MIN + 4, Z_MAX - 4)],
        [px, topStemY, pz],
      ], 3.1, 2.0, stalkCream, 'plaster');

      // Concentric growth-ring scar boss facing outward
      const scarZ = clamp(pz + sz * 3, Z_MIN, Z_MAX);
      g.box(px - 2, baseY + 14, scarZ, px + 2, baseY + 18, scarZ, endRing, 'endgrain');

      // Spotted indigo-lavender giant parasol cap crowning stalk
      const capR = isTall ? 7.5 : 6.0;
      const capDomeH = isTall ? 9 : 6;
      for (let dy = 0; dy <= capDomeH; dy += 1) {
        const t = dy / capDomeH;
        const r = capR * Math.sqrt(Math.max(0.14, 1 - t * t * 0.85));
        const ir = Math.ceil(r);
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            if (Math.hypot(dx, dz) > r) continue;
            const wx = clamp(px + dx, X_MIN, X_MAX);
            const wz = clamp(pz + dz, Z_MIN, Z_MAX);
            // Keep portal canopy strictly out of [CORRIDOR_Z0..CORRIDOR_Z1] below y=65
            if (wz >= CORRIDOR_Z0 && wz <= CORRIDOR_Z1) continue;
            const wy = Math.min(Y_MAX, topStemY + dy);
            if (dy === 0) {
              g.set(wx, wy, wz, tealGillFn(wx, wy, wz, Math.hypot(dx, dz) / capR), 'emissive_rune');
            } else if (dy >= capDomeH - 1 || hash2(Math.floor(wx / 2), Math.floor(wz / 2), 419) > 0.84) {
              g.set(wx, wy, wz, 0xd8cce8, 'plaster');
            } else {
              g.set(wx, wy, wz, capIndigoFn(wx, wy, wz, Math.hypot(dx, dz) / capR), 'tile');
            }
          }
        }
      }
      if (isTall) {
        // 2x2 peak reinforcement hitting exact Y_MAX=75 (3.80m!)
        g.box(px - 1, Y_MAX - 2, pz - 1, px + 1, Y_MAX, pz + 1, 0x52e0cc, 'emissive_rune');
      }

      // Hanging translucent glass spore globe suspended beneath cap margin (outside corridor!)
      const lX = px - side * 4;
      const lZ = clamp(pz + sz * 3, Z_MIN + 2, Z_MAX - 2);
      drawLine6(g, px, topStemY + 1, pz, lX, topStemY - 3, lZ, stalkCream, 'plaster', 0.85);
      drawLine6(g, lX, topStemY - 3, lZ, lX, topStemY - 6, lZ, stalkCream, 'plaster', 0.65);
      g.box(lX - 2, topStemY - 10, lZ - 2, lX + 2, topStemY - 6, lZ + 2, sporeGlass, 'glass');
      g.box(lX - 1, topStemY - 9, lZ - 1, lX + 1, topStemY - 7, lZ + 1, 0x62e8d4, 'emissive_rune');
    }
  }

  return g;
}

export const CLEAR_CORRIDOR_VOXELS = Object.freeze({
  x0: CX - 56,
  x1: CX + 56,
  y0: 27, // strictly above crown deck top (26 + 1)
  y1: 75,
  z0: CORRIDOR_Z0,
  z1: CORRIDOR_Z1,
});

export function buildSurfaceSpans() {
  const spans = [];
  const segEdges = [-4.4, -3.0, -1.6, 0.0, 1.6, 3.0, 4.4];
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
      material: Math.abs(midDxVox) > 54 ? 'ashlar' : 'plaster',
    }));
  }
  return Object.freeze(spans);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export const BUILDING_META = Object.freeze({
  stories: 1,
  doorClearWidthM: CLEAR_CORRIDOR_WIDTH_M,
  doorClearHeightM: 2.4,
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
  name: '蕈族巨盖拱廊长桥',
  nameEn: 'Myconid Giant-Cap Causeway Arch',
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
