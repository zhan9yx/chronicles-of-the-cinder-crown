/**
 * @file src/content/packs/props_wilds/wilderness_ecological_landmarks/wld_eco_cinder_fallen_crown_monolith.js
 * Cinder Fallen Crown Monolith (`cinder_charred_thicket`).
 *
 * Iconic Chronicles of the Cinder Crown centerpiece monument sculpted at VS = 0.05m
 * (~7.2m x 6.2m x 5.8m tall) featuring:
 * - Scorched volcanic ash & scoria crater mound split by cooling magma vein fissures
 * - Colossal half-buried tilted ancient basalt king's crown statue (7 Gothic spires, royal filigree,
 *   tarnished brass inlays, and burning central royal bezel jewel)
 * - Diagonal molten ember-amber volcanic fissure cleaving the entire crown into two offset halves
 * - Ring of jagged tilted hexagonal volcanic basalt crags framing the monument
 * - Twisted blackened ironwood thorn-brambles coiling aggressively across the rubble and spikes
 * - Lone ancient broken forged-steel greatsword plunged into foreground ash rubble
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback-matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  clamp,
  drawBasaltColumn,
  drawBeam,
  drawCap,
  drawGroundPad,
  drawRockMound,
  hash2,
  hash3,
  mixHex,
  shadeHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const entryId = 'wld_eco_cinder_fallen_crown_monolith';
export const VOXEL_SIZE_METERS = 0.05;
export const PRIMARY_SUB_BIOME = 'cinder_charred_thicket';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'timber',
  'iron',
  'brass',
  'forged_metal',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 160;
  const dimY = 136;
  const dimZ = 140;
  const cx = 80;
  const cz = 70;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const basaltWall = paint('ashlar', 0x30323a, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.10 });
  const basaltSide = paint('ashlar', 0x262830, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.10 });
  const basaltRaw = (x, y, z) => {
    const vein = Math.sin(x * 0.21 + y * 0.16 - z * 0.19);
    const base = vein > 0.45 ? 0x3a3c45 : vein < -0.45 ? 0x1d1f26 : 0x2a2c34;
    return shadeHex(base, 0.94 + hash3(x, y, z, 907) * 0.12);
  };
  const crownCarved = (x, y, z, h = 0.5) => {
    const ridge = Math.sin(x * 0.17 - y * 0.22 + z * 0.15) * 0.08;
    const base = mixHex(0x282931, 0x45464f, clamp(h * 0.72 + 0.15, 0, 1));
    return shadeHex(base, 1.0 + ridge);
  };
  const ashSoil = (x, y, z) => {
    const d = Math.hypot(x - cx, z - cz);
    const n = hash3(x, y, z, 919);
    const base = d < 32 ? 0x1d191a : n > 0.65 ? 0x342f31 : 0x262224;
    return shadeHex(base, 0.94 + n * 0.12);
  };
  const charWood = (x, y, z) => {
    const crack = Math.sin(x * 0.35 + y * 0.25 + z * 0.3);
    const base = crack > 0.55 ? 0x332d2b : 0x1b1716;
    return shadeHex(base, 0.95 + hash3(x, y, z, 929) * 0.10);
  };
  const scorchedBrass = paint('metal', 0xa67a34, { variance: 0.10 });
  const ironDark = paint('metal', 0x2e3138, { variance: 0.09 });
  const steelBlade = paint('metal', 0x8f99a8, { variance: 0.08 });
  const magmaColor = (heat, x, y, z) => {
    const flicker = (hash3(x, y, z, 941) - 0.5) * 0.18;
    const h = clamp(heat + flicker, 0, 1);
    if (h > 0.72) return 0xffe272;
    if (h > 0.42) return 0xff8218;
    return 0xb2280a;
  };

  const setSafe = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, col, mat);
  };

  // -------------------------------------------------------------------------
  // 1. Scorched Volcanic Crater Mound & Radiating Molten Magma Vein Floor
  // -------------------------------------------------------------------------
  drawGroundPad(g, cx, cz, 68, 59, 2, ashSoil, 'soil', {
    edgeColorFn: basaltRaw,
    edgeMatKey: 'stone',
    pebbleColorFn: basaltRaw,
    pebbleMatKey: 'stone',
    seed: 947,
  });

  // Raised volcanic caldera floor cradling the sunken crown with jagged cooling veins
  for (let z = cz - 58; z <= cz + 58; z += 1) {
    for (let x = cx - 68; x <= cx + 68; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx / 64, dz / 55);
      if (d > 1.0) continue;
      const craterH = Math.round((1 - d * d) * 10 + Math.sin(dx * 0.14) * Math.cos(dz * 0.16) * 2.2);
      const ang = Math.atan2(dz, dx);
      // 7 radiating jagged magma cracks erupting outward from beneath crown cleft
      const rift = Math.abs(Math.sin(ang * 3.5 + Math.sin(Math.hypot(dx, dz) * 0.13) * 0.42));
      const isFissure = Math.hypot(dx, dz) > 8 && d < 0.88 && rift < 0.08;
      // Main bold glowing diagonal ground magma seam directly beneath the split crown!
      const diagDist = Math.abs((dx + 6) * 0.78 + dz * 0.62 - Math.sin(dz * 0.15) * 4.5);
      const isMainSeam = d < 0.82 && diagDist < 3.4;

      if (isMainSeam) {
        const heat = clamp(1 - diagDist / 3.8, 0.25, 1.0);
        for (let y = 0; y <= Math.max(1, craterH - 1); y += 1) {
          setSafe(x, y, z, magmaColor(heat, x, y, z), 'emissive_rune');
        }
        continue;
      }
      if (isFissure) {
        for (let y = 0; y <= Math.max(0, craterH); y += 1) {
          setSafe(x, y, z, magmaColor(0.85 - d * 0.6, x, y, z), 'emissive_rune');
        }
        continue;
      }
      if (craterH > 0) {
        for (let y = 0; y <= craterH; y += 1) {
          setSafe(x, y, z, y === craterH ? ashSoil(x, y, z) : basaltRaw(x, y, z), y === craterH ? 'soil' : 'stone');
        }
      }
    }
  }

  // Ring of jagged tilted hexagonal scorched basalt crags framing flanks & rear (kept below crown spires!)
  const crags = [
    [cx - 56, cz - 14, 5.8, 36, -8, -2],
    [cx - 48, cz - 34, 6.4, 42, -6, -5],
    [cx - 26, cz - 46, 6.0, 40, -3, -6],
    [cx + 12, cz - 48, 6.8, 46, 4, -6],
    [cx + 42, cz - 34, 6.2, 42, 8, -4],
    [cx + 56, cz - 8, 5.6, 34, 9, 2],
    [cx - 54, cz + 18, 4.8, 24, -7, 5],
    [cx + 52, cz + 22, 5.0, 26, 7, 5],
  ];
  for (let i = 0; i < crags.length; i += 1) {
    const [bx, bz, rad, topY, slX, slZ] = crags[i];
    drawBasaltColumn(g, bx, bz, 0, topY, rad, (x, y, z, t) => (
      t > 0.85 ? basaltWall(x, y, z) : shadeHex(basaltRaw(x, y, z), 0.92 + t * 0.14)
    ), 'stone', slX, slZ);
    // Flanking smaller sister basalt shard welded to base
    drawBasaltColumn(g, bx + (i % 2 === 0 ? 5 : -5), bz + 4, 0, Math.round(topY * 0.62), rad * 0.62, basaltSide, 'stone', slX * 0.6, slZ * 0.6);
  }

  // -------------------------------------------------------------------------
  // 2. Colossal Half-Buried Tilted Ancient Basalt King's Crown Statue
  //    Split diagonally by a blazing molten ember-amber fissure!
  // -------------------------------------------------------------------------
  // Apply dual Euler tilt so the crown sits half-sunk dynamically (~22 deg roll, ~14 deg pitch)
  const roll = -0.34;
  const pitch = 0.24;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  const pivotX = cx + 2;
  const pivotY = 26;
  const pivotZ = cz - 2;

  const worldToCrown = (wx, wy, wz) => {
    const dx = wx - pivotX;
    const dy = wy - pivotY;
    const dz = wz - pivotZ;
    // Undo pitch around X
    const y1 = dy * cp + dz * sp;
    const z1 = -dy * sp + dz * cp;
    // Undo roll around Z
    const x2 = dx * cr + y1 * sr;
    const y2 = -dx * sr + y1 * cr;
    return [x2, y2, z1];
  };

  const spireCount = 7;
  const outerR = 39;
  const innerR = 29;
  const circletH = 26;

  // Evaluate diagonal tectonic split plane in crown-local coordinates!
  // Splits steeply across the crown from upper-left spire down through front-center-right!
  const fissurePlaneDist = (lx, ly, lz) => {
    const jag = Math.sin(ly * 0.14) * 1.6 + Math.cos(lz * 0.16) * 1.0;
    return (lx * 0.90 + ly * 0.18 - 4) + jag;
  };

  for (let wy = 0; wy <= 130; wy += 1) {
    for (let wz = 12; wz <= dimZ - 12; wz += 1) {
      for (let wx = 12; wx <= dimX - 12; wx += 1) {
        const [rawLx, rawLy, rawLz] = worldToCrown(wx, wy, wz);
        if (rawLy < -26 || rawLy > 102) continue;

        const splitD = fissurePlaneDist(rawLx, rawLy, rawLz);
        // Carve bold 7-voxel wide jagged volcanic cleft right down the crown!
        const isFissureGap = Math.abs(splitD) < 3.4;
        if (isFissureGap) continue;

        // Subtle tectonic heave offset between the two fractured crown halves!
        const shift = splitD > 0 ? 1 : -1;
        const lx = rawLx - shift * 2.0;
        const ly = rawLy + (shift > 0 ? -2.0 : 1.0);
        const lz = rawLz + (shift > 0 ? 1.5 : -1.0);

        const r = Math.hypot(lx, lz);
        if (r > outerR + 10 || r < innerR - 3) continue;

        const ang = Math.atan2(lz, lx); // 0 = +X, PI/2 = +Z front!
        const spirePhase = ((ang - Math.PI * 0.5) / (Math.PI * 2)) * spireCount;
        const spireIdx = Math.round(spirePhase);
        const normSpire = ((spireIdx % spireCount) + spireCount) % spireCount;
        const dSpire = Math.abs(spirePhase - spireIdx);

        // Tall heroic Gothic crown spires towering boldly above basalt crags (~5.6-5.8m!)
        let maxSpireH = 50;
        if (normSpire === 0) maxSpireH = 68;
        else if (normSpire === 1 || normSpire === 6) maxSpireH = 56;
        else if (normSpire === 2) maxSpireH = 22; // Dramatically snapped broken spire!
        else if (normSpire === 5) maxSpireH = 48;
        else maxSpireH = 52;

        const localY = ly - circletH;
        let inCrown = false;
        let isTrim = false;
        let isEdge = false;
        let isBezelGlow = false;

        if (ly >= -14 && ly <= circletH) {
          const flare = Math.pow(Math.max(0, ly + 14) / (circletH + 14), 1.35) * 4.5;
          const isLowerMold = ly >= -4 && ly <= 0;
          const isUpperMold = ly >= circletH - 3 && ly <= circletH;
          const bandExtra = (isLowerMold || isUpperMold) ? 2.6 : 0;
          const ro = outerR + flare + bandExtra;
          const ri = innerR + flare * 0.65;
          if (r <= ro && r >= ri) {
            inCrown = true;
            isEdge = r > ro - 1.4;
            // Bold 2-vox royal brass filigree horizontal bands + vertical ribs
            if (Math.abs(ly - 2) < 1.8 || Math.abs(ly - (circletH - 5)) < 1.8) isTrim = true;
            if (Math.abs(ly - 11) < 4.5 && Math.abs(dSpire) < 0.09 && r > ro - 2.2) isTrim = true;
            if (normSpire === 0 && dSpire < 0.14 && ly >= 6 && ly <= 19 && r > ro - 3.6 && lz > 0) {
              if (Math.hypot(dSpire * 26, (ly - 12.5)) < 3.4) {
                isBezelGlow = true;
              } else if (r > ro - 1.8) {
                isTrim = true;
              }
            }
          }
        } else if (localY > 0 && localY <= maxSpireH) {
          const st = localY / Math.max(1, maxSpireH);
          const shoulderFlare = (st > 0.42 && st < 0.62 && normSpire !== 2) ? 0.08 * Math.sin(((st - 0.42) / 0.20) * Math.PI) : 0;
          const halfAng = Math.max(0.055, (1 - Math.pow(st, 0.88)) * 0.31 + shoulderFlare);
          if (dSpire <= halfAng) {
            const inLancet = normSpire !== 2 && st > 0.16 && st < 0.46 && dSpire < halfAng * 0.30;
            if (!inLancet) {
              const flare = 4.5 + st * 4.2;
              const thick = 5.4 * (1 - st * 0.34);
              const ro = outerR + flare;
              const ri = ro - thick * 2;
              if (r <= ro && r >= ri) {
                inCrown = true;
                isEdge = dSpire > halfAng - 0.06 || r > ro - 1.4;
                if (st > 0.82 && normSpire !== 2) isTrim = true;
              }
            }
          }
        }

        if (!inCrown) continue;

        const isSolidFinial = localY > 0 && (localY / Math.max(1, maxSpireH)) > 0.82 && normSpire !== 2;
        const isFissureFace = Math.abs(splitD) < 6.8;
        if (isBezelGlow) {
          setSafe(wx, wy, wz, magmaColor(0.92, wx, wy, wz), 'emissive_rune');
        } else if (isFissureFace) {
          const heat = clamp(1 - (Math.abs(splitD) - 3.4) / 3.4, 0.22, 1.0);
          setSafe(wx, wy, wz, magmaColor(heat, wx, wy, wz), 'emissive_rune');
        } else if (isSolidFinial || (isTrim && isEdge)) {
          setSafe(wx, wy, wz, scorchedBrass(wx, wy, wz), 'brass');
        } else {
          const hNorm = clamp((wy - 10) / 110, 0, 1);
          setSafe(wx, wy, wz, crownCarved(wx, wy, wz, hNorm), isEdge ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // Ground-hugging cooling magma spill pool directly beneath the crown cleft on the crater floor
  for (let z = cz + 24; z <= cz + 48; z += 1) {
    const t = (z - (cz + 24)) / 24;
    const rx = cx + 4 - t * 6 + Math.sin(z * 0.25) * 2.5;
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) > 3 * (1 - t * 0.45)) continue;
      const dist = Math.hypot(rx + dx - cx, z - cz);
      const hy = Math.max(0, Math.round((1 - Math.pow(dist / 64, 2)) * 10));
      const heat = clamp(0.95 - t * 0.55 - Math.abs(dx) * 0.14, 0.25, 1.0);
      for (let y = 0; y <= hy; y += 1) {
        setSafe(rx + dx, y, z, magmaColor(heat, rx + dx, y, z), 'emissive_rune');
      }
    }
  }
  // Ensure molten magma pool rises cleanly up to y = 11 directly under crown cleft notch (x=82, z=108)
  for (let y = 0; y <= 11; y += 1) {
    setSafe(cx + 2, y, cz + 38, magmaColor(0.88, cx + 2, y, cz + 38), 'emissive_rune');
  }

  // Fallen snapped top chunk of the broken side-spire half-buried in foreground ash rubble!
  drawBeam(g, [cx + 38, 1, cz + 32], [cx + 48, 14, cz + 26], 4.8, 1.2, (x, y, z, t) => (t > 0.78 ? scorchedBrass(x, y, z) : basaltWall(x, y, z)), 'ashlar');
  drawRockMound(g, cx + 36, 0, cz + 34, 8, 5, 8, basaltRaw, { matKey: 'stone', seed: 977 });

  // -------------------------------------------------------------------------
  // 3. Twisted Blackened Ironwood Thorn-Brambles Coiling Around the Crown
  // -------------------------------------------------------------------------
  const brambles = [
    [[cx - 48, 0, cz + 22], [cx - 44, 24, cz + 14], [cx - 34, 48, cz + 24], [cx - 18, 66, cz + 28]],
    [[cx + 48, 0, cz + 18], [cx + 40, 22, cz + 20], [cx + 30, 42, cz + 10], [cx + 22, 60, cz + 12]],
    [[cx - 38, 0, cz - 34], [cx - 36, 34, cz - 26], [cx - 24, 64, cz - 14], [cx - 10, 78, cz - 10]],
    [[cx + 36, 0, cz - 36], [cx + 34, 30, cz - 24], [cx + 20, 56, cz - 16], [cx + 6, 70, cz - 6]],
  ];
  for (let bi = 0; bi < brambles.length; bi += 1) {
    const pts = brambles[bi];
    for (let i = 0; i < pts.length - 1; i += 1) {
      drawBeam(g, pts[i], pts[i + 1], 2.2 - i * 0.4, 1.8 - i * 0.4, charWood, 'timber', { knotAmp: 2.2, seed: 983 + bi * 11 });
      // Sharp jagged charcoal thorn spurs jutting outward along each bramble arc
      const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      const mz = (pts[i][2] + pts[i + 1][2]) * 0.5;
      const dirX = mx < cx ? -1 : 1;
      drawBeam(g, [mx, my, mz], [mx + dirX * 7, my + 5, mz + 3], 1.1, 0.4, charWood, 'timber');
      // Faint smoldering ember scar near bramble roots
      if (i === 0) {
        setSafe(mx, my + 2, mz + 1, magmaColor(0.55, mx, my, mz), 'emissive_rune');
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. Heroic Scale Cue: Broken Ancient Greatsword Plunged in Ash Foreground
  // -------------------------------------------------------------------------
  const swBase = [cx - 18, 1, cz + 46];
  const swHilt = [cx - 14, 24, cz + 43];
  drawBeam(g, swBase, swHilt, 1.55, 1.2, steelBlade, 'forged_metal');
  // Crossguard quillons
  drawBeam(g, [swHilt[0] - 6, swHilt[1] - 1, swHilt[2] + 1], [swHilt[0] + 6, swHilt[1] + 1, swHilt[2] - 1], 1.05, 1.05, scorchedBrass, 'brass');
  // Grip & pommel
  drawBeam(g, swHilt, [swHilt[0] + 1, swHilt[1] + 9, swHilt[2] - 1], 0.9, 0.85, ironDark, 'iron');
  drawCap(g, swHilt[0] + 1, swHilt[1] + 10, swHilt[2] - 1, 1.4, scorchedBrass, 'brass');
  drawRockMound(g, swBase[0], 0, swBase[2], 6, 4, 6, basaltRaw, { matKey: 'stone', seed: 997 });

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const prunedCount = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = buildCraftAssetHandle(entryId, g, { lodLevel: ctx.lodLevel ?? 0 });
  ctx.inspectGrid?.(g, 'root');
  handle.craftTier = 'v3_mastercraft';
  handle.object3D.name = entryId;
  handle.object3D.craftTier = 'v3_mastercraft';
  handle.object3D.userData.craftTier = 'v3_mastercraft';
  handle.object3D.userData.subBiomeId = PRIMARY_SUB_BIOME;
  handle.object3D.userData.prunedFloatingVoxels = prunedCount;
  handle.prunedFloatingVoxels = prunedCount;
  return handle;
}

export const build = buildVisual;
export const entry = Object.freeze({
  id: entryId,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default buildVisual;
