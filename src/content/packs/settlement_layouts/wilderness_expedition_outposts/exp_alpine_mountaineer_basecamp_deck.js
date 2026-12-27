/**
 * @file src/content/packs/settlement_layouts/wilderness_expedition_outposts/exp_alpine_mountaineer_basecamp_deck.js
 * Alpine Mountaineer Basecamp Deck (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 5.80m H x 4.80m D -> 140 x 116 x 96 vox):
 * - Granite alpine outcrop shelf with sculpted wind-carved snowdrifts, ice veins & dwarf pine boughs
 * - Sturdy timber snow-deck on dressed dry-stone ashlar piers with stepped front access stairs
 * - Pitched fur-trimmed crimson-and-cream expedition canvas tent with open entrance (`1.50m` clear!)
 * - Cozy fur bedroll & brass-cornered expedition trunk visible inside the open tent bay
 * - Racked climbing ice-axes, coiled climbing ropes & firewood stack along the east gear deck
 * - Grounded wooden supply sled with iron-shod bent runners, cargo crate & strapped pack
 * - Cast-iron camp brazier stove-lantern & braced signal flagpole with trail beacon (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeaconCage,
  drawBeam6,
  drawCrate,
  drawRopeCoil,
  drawRoundPost,
  finishExpeditionHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './expedition_helpers.js';

export const entryId = 'exp_alpine_mountaineer_basecamp_deck';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 vox clear tent entrance bay
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'snow',
  'ice',
  'iron',
  'brass',
  'fabric',
  'fur',
  'foliage',
  'emissive_rune',
]);

// Open tent doorway centered around x = 55 (cx = 74 -> x in [41..70], offsets -33..-4 -> 30 vox = 1.50m!)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 11,
  xMinOff: -33,
  xMaxOff: -4,
  minClearHeightVox: 44, // y = 12..55 (2.20m clear headroom under steep tent roof slope!)
  zMinOff: -12, // z = 40..78 (inside spacious tent front bay out onto snow-deck)
  zMaxOff: 26,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_alpine_entry_stairs',
    kind: 'stair_ramp',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.65, y: 0.1, z: 1.45 }, max: { x: -0.2, y: 0.55, z: 2.15 } }),
    topY: 0.55,
  }),
  Object.freeze({
    id: 'span_alpine_snow_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.0, y: 0.55, z: -1.8 }, max: { x: 2.4, y: 0.55, z: 1.45 } }),
    topY: 0.55,
  }),
  Object.freeze({
    id: 'span_alpine_tent_interior',
    kind: 'room_floor',
    walkable: true,
    bounds: Object.freeze({ min: { x: -2.4, y: 0.55, z: -1.45 }, max: { x: 0.45, y: 0.55, z: 1.0 } }),
    topY: 0.55,
  }),
]);

function drawIceAxe(g, xBase, yBot, zBase, woodFn, ironFn, gripFn) {
  // Shaft leaning slightly back into rack bar at y = 34
  drawBeam6(g, xBase, yBot, zBase, xBase, yBot + 24, zBase - 3, woodFn, 'timber', 1, 0, 0);
  // Dark grip wrap near bottom handle
  g.box(xBase, yBot + 2, zBase, xBase + 1, yBot + 7, zBase, gripFn, 'fur');
  // Curved forged iron pick (+Z) and adze blade (-Z)
  g.box(xBase, yBot + 23, zBase - 7, xBase + 1, yBot + 25, zBase + 3, ironFn, 'iron');
  g.box(xBase, yBot + 21, zBase + 3, xBase + 1, yBot + 23, zBase + 5, ironFn, 'iron');
  g.box(xBase, yBot + 24, zBase - 9, xBase + 1, yBot + 25, zBase - 7, ironFn, 'iron');
  // Steel spike ferrule at bottom grounded solidly onto deck
  g.box(xBase, yBot, zBase, xBase + 1, yBot + 1, zBase, ironFn, 'iron');
}

function buildGrid() {
  const dimX = 148;
  const dimY = 124;
  const dimZ = 104;
  const cx = 74;
  const cz = 52;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..143] = 140 vox = 7.00m, y: [0..115] = 116 vox = 5.80m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural material painters (strictly canonical paint() presets)
  const graniteCol = paint('ashlar', 0x5d6470, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 });
  const dryAshlar = paint('ashlar', 0x6f7580, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.085 });
  const cedarDeckXZ = paint('timber', 0x714b30, { plane: 'xz', plankW: 3, plankLen: 22, grainAxis: 'x', variance: 0.08 });
  const cedarBeam = paint('timber', 0x5a3922, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 });
  const pineLog = (x, y, z) => {
    const grain = Math.sin(x * 0.7 + z * 0.7) * 0.5 + 0.5;
    return lerpColorHex(0x4a311e, 0x704b2f, grain * 0.45 + hash3(x >> 1, y >> 2, z >> 1, 201) * 0.55);
  };
  const endgrainCol = (x, y, z) => {
    const ring = Math.sin(Math.hypot((x % 7) - 3, (z % 7) - 3) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0xa88456, 0xd4b27f, ring * 0.58 + hash3(x, y, z, 211) * 0.42);
  };
  // Keep snow crisp cool off-white with channels <= 0xf0!
  const snowCol = (x, y, z) => {
    const drift = Math.sin(x * 0.14 + z * 0.12) * 0.5 + 0.5;
    return lerpColorHex(0xc8d6e2, 0xe6edf2, drift * 0.55 + hash3(x >> 1, y >> 1, z >> 1, 223) * 0.45);
  };
  const iceCol = (x, y, z) => lerpColorHex(0x7ab4cf, 0xb8dce8, hash3(x >> 1, y, z >> 1, 227));
  const pineBough = (x, y, z) => lerpColorHex(0x284d38, 0x456e52, hash3(x >> 1, y >> 1, z >> 1, 229));
  const ironCol = paint('metal', 0x2c323a, { variance: 0.075 });
  const brassCol = paint('metal', 0xc99c3c, { variance: 0.065 });
  const crimsonCanvas = paint('silk', 0x9b242a, { variance: 0.07 });
  const creamCanvas = paint('silk', 0xdccfb4, { variance: 0.06 });
  const ropeCol = (x, y, z) => lerpColorHex(0x9a8255, 0xc4a977, hash3(x, y, z, 233));
  const wolfFur = paint('fur', 0x73685c, { variance: 0.10 });
  const furDark = paint('fur', 0x463d36, { variance: 0.09 });
  const bedFur = paint('fur', 0x8f6b47, { variance: 0.09 });
  const stoveGlow = (x, y, z) => {
    const p = Math.sin(x * 0.55 + y * 0.55 + z * 0.45) * 0.5 + 0.5;
    return p > 0.62 ? 0xffeb92 : p > 0.28 ? 0xff9f2e : 0xdc501a;
  };

  // ---------------------------------------------------------------------------
  // 1. Alpine Granite Shelf, Ice Veins & Sculpted Wind-Carved Snowdrifts
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const driftH = 1 + Math.round((Math.sin(x * 0.09 + z * 0.07) * 0.5 + 0.5) * 2);
      const inRearRidge = z < 16 && x < 54;
      const topY = inRearRidge ? driftH + 2 : Math.min(2, driftH);
      const baseRock = inRearRidge && hash2(x >> 2, z >> 2, 239) > 0.55;
      // Uniform snow tint at y=0 avoids unoccluded underside quad bloat while keeping LOD1 crisp snow
      g.set(x, 0, z, baseRock ? 0x555c66 : 0xcad6e0, baseRock ? 'stone' : 'snow');
      for (let y = 1; y <= topY; y += 1) {
        if (y === topY) {
          const rockPeak = baseRock || (edgeX < 4 && hash2(x, z, 241) > 0.68);
          g.set(x, y, z, rockPeak ? graniteCol(x, y, z) : snowCol(x, y, z), rockPeak ? 'stone' : 'snow');
        } else {
          g.set(x, y, z, baseRock ? graniteCol(x, y, z) : snowCol(x, y, z), baseRock ? 'stone' : 'snow');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteCol, 'stone');
  // Stepping flagstones cleared cleanly through snow leading up to wooden access stairs
  for (const [fx, fz, rad] of [[50, 94, 4], [62, 95, 4], [56, 91, 4]]) {
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (Math.hypot(dx, dz) > rad * 0.85) continue;
        g.box(fx + dx, 1, fz + dz, fx + dx, 2, fz + dz, dryAshlar, 'ashlar');
      }
    }
  }

  // Jagged alpine boulder crags & ice crystals on rear-west & front-west shoulders
  for (const [bx, bz, rx, ry, rz] of [
    [13, 18, 7, 10, 7],
    [11, 30, 5, 6, 6],
    [132, 16, 7, 8, 6],
    [16, 86, 6, 5, 5],
    [133, 44, 5, 6, 5],
  ]) {
    g.ellipsoid(bx, 3, bz, rx, ry, rz, graniteCol, 'stone');
    // Snow cap perched atop rock facets
    for (let dz = -rx; dz <= rx; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (Math.hypot(dx, dz) > rx * 0.72) continue;
        const py = 3 + Math.round(ry * 0.85);
        g.box(bx + dx, py, bz + dz, bx + dx, py + 1, bz + dz, snowCol, 'snow');
      }
    }
  }
  // Crystalline frost-ice shards jutting from the cold north-west crag
  for (const [ix, iz, ih] of [[10, 22, 14], [18, 12, 12], [128, 12, 11], [137, 22, 9]]) {
    drawBeam6(g, ix, 2, iz, ix + (ix < 70 ? 2 : -2), 2 + ih, iz + 1, iceCol, 'ice', 1, 1, 1);
  }
  // Frost-dusted dwarf pine boughs peeking beside rear stones
  for (const [px, pz, rad, h] of [[24, 12, 5, 11], [124, 12, 4, 9], [12, 68, 4, 9]]) {
    g.box(px - 1, 2, pz - 1, px + 1, 4 + Math.floor(h / 2), pz + 1, pineLog, 'timber');
    for (let dy = 0; dy < h; dy += 1) {
      const rNow = Math.max(1, Math.round(rad * (1 - dy / (h + 1))));
      for (let dz = -rNow; dz <= rNow; dz += 1) {
        for (let dx = -rNow; dx <= rNow; dx += 1) {
          if (Math.hypot(dx, dz) > rNow + 0.15) continue;
          const isSnowTip = dy >= h - 3 || (dy % 3 === 2 && Math.hypot(dx, dz) >= rNow - 0.8);
          g.set(px + dx, 4 + dy, pz + dz, isSnowTip ? snowCol(px + dx, 4 + dy, pz + dz) : pineBough(px + dx, 4 + dy, pz + dz), isSnowTip ? 'snow' : 'foliage');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Elevated Timber Snow-Deck on Dressed Ashlar Piers (y = 0..11)
  // ---------------------------------------------------------------------------
  const dx0 = 16;
  const dx1 = 122;
  const dz0 = 18;
  const dz1 = 78;

  // Heavy mortared dry-stone corner & midpoint piers
  for (const px of [18, 48, 86, 116]) {
    for (const pz of [20, 48, 72]) {
      g.box(px - 3, 1, pz - 3, px + 3, 8, pz + 3, dryAshlar, 'ashlar');
    }
  }
  // Low stone retaining plinth skirt visible beneath deck perimeter
  g.box(dx0 + 2, 1, dz0 + 2, dx1 - 2, 6, dz0 + 4, dryAshlar, 'ashlar');
  g.box(dx0 + 2, 1, dz1 - 4, dx1 - 2, 6, dz1 - 2, dryAshlar, 'ashlar');

  // Under-deck timber joists
  for (let x = dx0 + 2; x <= dx1 - 2; x += 12) {
    g.box(x, 7, dz0, x + 2, 9, dz1, cedarBeam, 'timber');
  }
  // Heavy snow-deck planking (y = 10..11)
  g.box(dx0, 9, dz0, dx1, 10, dz1, cedarDeckXZ, 'timber');
  for (let z = dz0; z <= dz1; z += 1) {
    if (z % 4 === 0 && z > dz0 && z < dz1) continue;
    for (let x = dx0; x <= dx1; x += 1) {
      g.set(x, 11, z, cedarDeckXZ(x, 11, z), 'timber');
    }
  }
  g.box(dx0, 10, dz0, dx1, 10, dz1, cedarBeam, 'timber');

  // Deck snowdrifts pushed softly into the exposed corners (clear of doorway & stairs!)
  for (const [sx, sz, rad] of [[20, 74, 5], [118, 74, 5], [118, 22, 6], [20, 22, 5]]) {
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const h = Math.max(1, Math.round((1 - d / rad) * 3));
        g.box(sx + dx, 12, sz + dz, sx + dx, 11 + h, sz + dz, snowCol, 'snow');
      }
    }
  }

  // Stepped wooden access stairs aligned cleanly in front of tent entrance (x = 40..71, z = 79..90)
  for (let step = 0; step < 4; step += 1) {
    const z0 = 79 + step * 3;
    const z1 = z0 + 2;
    const yTop = 9 - step * 2;
    g.box(39, 1, z0, 72, yTop, z1, cedarDeckXZ, 'timber');
    // Sturdy flank stringer curbs (strictly clear of x: 41..70!)
    g.box(36, 1, z0, 38, yTop + 3, z1, cedarBeam, 'timber');
    g.box(73, 1, z0, 75, yTop + 3, z1, cedarBeam, 'timber');
  }
  // Low timber safety rail along east front deck edge
  g.box(76, 12, 75, 116, 14, 77, cedarBeam, 'timber');
  g.box(76, 12, 75, 78, 24, 77, cedarBeam, 'timber');
  g.box(96, 12, 75, 98, 24, 77, cedarBeam, 'timber');
  g.box(116, 12, 75, 118, 24, 77, cedarBeam, 'timber');
  g.box(76, 22, 75, 118, 24, 77, cedarBeam, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Pitched Fur-Trimmed Crimson-and-Cream Expedition Canvas Tent
  // ---------------------------------------------------------------------------
  const tentX0 = 26;
  const tentX1 = 85;
  const tentCX = 55.5;
  const tentZ0 = 22;
  const tentZ1 = 70;
  const kneeTopY = 40;
  const ridgeY = 83;
  const halfSpanX = (tentX1 - tentX0) / 2;

  // Low timber base sill framing tent footprint (open doorway across x: 41..70!)
  g.box(tentX0, 12, tentZ0, tentX0 + 2, 16, tentZ1, cedarBeam, 'timber');
  g.box(tentX1 - 2, 12, tentZ0, tentX1, 16, tentZ1, cedarBeam, 'timber');
  g.box(tentX0, 12, tentZ0, tentX1, 16, tentZ0 + 2, cedarBeam, 'timber');

  const stripeColor = (x, y, z) => {
    const band = Math.floor((z - tentZ0) / 8) & 1;
    return band === 0 ? crimsonCanvas(x, y, z) : creamCanvas(x, y, z);
  };
  const stripeGableColor = (x, y, z) => {
    const band = Math.floor((x - tentX0) / 8) & 1;
    return band === 0 ? crimsonCanvas(x, y, z) : creamCanvas(x, y, z);
  };

  // Vertical canvas knee walls (x = tentX0, tentX1) + closed rear canvas wall (z = tentZ0)
  for (let z = tentZ0; z <= tentZ1; z += 1) {
    for (let y = 12; y <= kneeTopY; y += 1) {
      g.set(tentX0, y, z, stripeColor(tentX0, y, z), 'fabric');
      g.set(tentX0 + 1, y, z, stripeColor(tentX0 + 1, y, z), 'fabric');
      g.set(tentX1, y, z, stripeColor(tentX1, y, z), 'fabric');
      g.set(tentX1 - 1, y, z, stripeColor(tentX1 - 1, y, z), 'fabric');
    }
  }
  for (let x = tentX0; x <= tentX1; x += 1) {
    for (let y = 12; y <= kneeTopY; y += 1) {
      g.set(x, y, tentZ0, stripeGableColor(x, y, tentZ0), 'fabric');
      g.set(x, y, tentZ0 + 1, stripeGableColor(x, y, tentZ0 + 1), 'fabric');
    }
  }

  // Steep pitched striped canvas roof with gentle catenary sag & snow pillow leeward drift!
  for (let z = tentZ0 - 2; z <= tentZ1 + 2; z += 1) {
    for (let x = tentX0 - 3; x <= tentX1 + 3; x += 1) {
      const t = Math.abs(x - tentCX) / halfSpanX;
      if (t > 1.12) continue;
      // Slight catenary droop between end poles at z = tentZ0 & z = tentZ1
      const zSpan = Math.sin(clamp01((z - tentZ0) / (tentZ1 - tentZ0)) * Math.PI);
      const sag = Math.round(zSpan * 2.0 * (1 - t * 0.4));
      const yRoof = Math.round(ridgeY - t * (ridgeY - kneeTopY)) - sag;

      const isEaveEdge = t >= 1.00;
      const isFrontBackEdge = z <= tentZ0 - 1 || z >= tentZ1 + 1;
      for (let dy = 0; dy < 3; dy += 1) {
        const py = yRoof - dy;
        if (!g.inBounds(x, py, z)) continue;
        if (isEaveEdge && dy <= 1) {
          g.set(x, py, z, wolfFur(x, py, z), 'fur');
        } else if (isFrontBackEdge && dy <= 1) {
          g.set(x, py, z, wolfFur(x, py, z), 'fur');
        } else {
          const base = stripeColor(x, py, z);
          g.set(x, py, z, dy === 0 ? base : shadeColorHex(base, 0.85), 'fabric');
        }
      }
      // Sculpted alpine snow blanket settled softly on west/leeward roof flank & ridge crest
      const onSnowSide = (x < tentCX + 2) || (x >= tentCX - 4 && x <= tentCX + 4);
      if (onSnowSide && z >= tentZ0 && z <= tentZ1 && t < 0.96) {
        const snowPatch = Math.sin(z * 0.19 + x * 0.11) * 0.5 + 0.5;
        if (snowPatch > 0.28 || t < 0.22) {
          g.set(x, yRoof + 1, z, snowCol(x, yRoof + 1, z), 'snow');
          if (snowPatch > 0.62 && t < 0.72) {
            g.set(x, yRoof + 2, z, snowCol(x, yRoof + 2, z), 'snow');
          }
        }
      }
      // Glistening ice icicles rooted solidly (2-vox thick base!) along west eave
      if (x === tentX0 - 2 && z % 7 === 0 && z > tentZ0 + 2 && z < tentZ1 - 2) {
        const icLen = 4 + (z % 3);
        g.box(x, yRoof - icLen, z, x + 1, yRoof - 1, z + 1, iceCol, 'ice');
      }
    }
  }

  // Rear gable canvas closure triangle (z = tentZ0..tentZ0+1)
  for (let x = tentX0 + 1; x <= tentX1 - 1; x += 1) {
    const t = Math.abs(x - tentCX) / halfSpanX;
    const yTop = Math.round(ridgeY - t * (ridgeY - kneeTopY));
    for (let y = kneeTopY + 1; y <= yTop; y += 1) {
      g.set(x, y, tentZ0, stripeGableColor(x, y, tentZ0), 'fabric');
      g.set(x, y, tentZ0 + 1, stripeGableColor(x, y, tentZ0 + 1), 'fabric');
    }
  }

  // Front tent entrance side flaps rolled back cleanly OUTSIDE x in [41..70]!
  for (let y = 12; y <= kneeTopY; y += 1) {
    for (let x = tentX0 + 1; x <= 40; x += 1) {
      const isTrim = x >= 38;
      g.set(x, y, tentZ1, isTrim ? wolfFur(x, y, tentZ1) : crimsonCanvas(x, y, tentZ1), isTrim ? 'fur' : 'fabric');
      g.set(x, y, tentZ1 - 1, isTrim ? wolfFur(x, y, tentZ1 - 1) : crimsonCanvas(x, y, tentZ1 - 1), isTrim ? 'fur' : 'fabric');
    }
    for (let x = 71; x <= tentX1 - 1; x += 1) {
      const isTrim = x <= 73;
      g.set(x, y, tentZ1, isTrim ? wolfFur(x, y, tentZ1) : crimsonCanvas(x, y, tentZ1), isTrim ? 'fur' : 'fabric');
      g.set(x, y, tentZ1 - 1, isTrim ? wolfFur(x, y, tentZ1 - 1) : crimsonCanvas(x, y, tentZ1 - 1), isTrim ? 'fur' : 'fabric');
    }
  }
  // Upper front gable valance framed with thick fur trim above y = 56!
  for (let x = tentX0 + 1; x <= tentX1 - 1; x += 1) {
    const t = Math.abs(x - tentCX) / halfSpanX;
    const yTop = Math.round(ridgeY - t * (ridgeY - kneeTopY));
    const yBot = Math.max(57, Math.round(yTop - 16));
    for (let y = yBot; y <= yTop; y += 1) {
      const isHem = y <= yBot + 2;
      g.set(x, y, tentZ1, isHem ? wolfFur(x, y, tentZ1) : stripeGableColor(x, y, tentZ1), isHem ? 'fur' : 'fabric');
      g.set(x, y, tentZ1 - 1, isHem ? wolfFur(x, y, tentZ1 - 1) : stripeGableColor(x, y, tentZ1 - 1), isHem ? 'fur' : 'fabric');
    }
  }

  // Heavy crossed spruce A-frame poles outside front & rear gables + ridgepole
  g.box(54, ridgeY - 3, tentZ0 - 4, 57, ridgeY, tentZ1 + 4, cedarBeam, 'timber');
  g.box(54, ridgeY - 3, tentZ0 - 4, 57, ridgeY, tentZ0 - 4, endgrainCol, 'endgrain');
  g.box(54, ridgeY - 3, tentZ1 + 4, 57, ridgeY, tentZ1 + 4, endgrainCol, 'endgrain');
  for (const gz of [tentZ0 - 2, tentZ1 + 2]) {
    // Vertical corner pole framing flanks + elevated crossed ridge spars clear of doorway bay
    g.box(25, 12, gz, 27, kneeTopY + 1, gz + 1, pineLog, 'timber');
    g.box(83, 12, gz, 85, kneeTopY + 1, gz + 1, pineLog, 'timber');
    drawBeam6(g, 25, kneeTopY, gz, 59, ridgeY + 7, gz, pineLog, 'timber', 1, 1, 1);
    drawBeam6(g, 84, kneeTopY, gz, 50, ridgeY + 7, gz, pineLog, 'timber', 1, 1, 1);
    g.box(58, ridgeY + 6, gz, 61, ridgeY + 8, gz + 1, endgrainCol, 'endgrain');
    g.box(49, ridgeY + 6, gz, 52, ridgeY + 8, gz + 1, endgrainCol, 'endgrain');
    // Iron lashing ferrule at A-frame crossing
    g.box(53, ridgeY - 2, gz - 1, 58, ridgeY + 2, gz + 2, ironCol, 'iron');
  }

  // Taut 6-connected guy-ropes from tent eaves down to iron deck stakes (LOD1-safe!)
  for (const gz of [tentZ0 + 6, tentZ0 + 24, tentZ1 - 4]) {
    drawBeam6(g, tentX0 - 2, kneeTopY, gz, 18, 12, gz, ropeCol, 'fabric', 1, 1, 0);
    g.box(17, 12, gz - 1, 19, 16, gz + 1, ironCol, 'iron');
    drawBeam6(g, tentX1 + 2, kneeTopY, gz, 88, 12, gz, ropeCol, 'fabric', 1, 1, 0);
    g.box(87, 12, gz - 1, 89, 16, gz + 1, ironCol, 'iron');
  }

  // Cozy expedition interior (strictly behind z = 39 so open bay probe stays 100% clear!)
  // Thick wolf-fur bedroll laid along back-west corner
  g.box(30, 12, 24, 52, 15, 37, bedFur, 'fur');
  g.box(30, 16, 25, 42, 18, 36, furDark, 'fur'); // rolled fur blanket edge
  g.box(47, 16, 26, 52, 19, 34, creamCanvas, 'fabric'); // canvas camp pillow
  // Brass-cornered expedition trunk beside bedroll
  drawCrate(g, 58, 12, 25, 76, 22, 36, cedarBeam, endgrainCol, brassCol, { metalMat: 'brass' });

  // ---------------------------------------------------------------------------
  // 4. Glowing Brazier Stove-Lantern, Ice-Axe Rack & Coiled Rope (East Deck)
  // ---------------------------------------------------------------------------
  // Brazier stove-lantern sitting on flat granite hearth slab right beside tent door
  g.box(92, 12, 54, 108, 13, 70, dryAshlar, 'ashlar');
  const stX = 100;
  const stZ = 62;
  // Four short forged iron stove feet
  for (const ox of [-4, 3]) {
    for (const oz of [-4, 3]) {
      g.box(stX + ox, 14, stZ + oz, stX + ox + 1, 17, stZ + oz + 1, ironCol, 'iron');
    }
  }
  // Cylindrical iron stove base & fire chamber
  g.box(stX - 5, 17, stZ - 5, stX + 5, 19, stZ + 5, ironCol, 'iron');
  g.box(stX - 3, 20, stZ - 3, stX + 3, 29, stZ + 3, stoveGlow, 'emissive_rune');
  // Iron ribs framing the glowing hearth window
  for (const ox of [-4, 4]) {
    for (const oz of [-4, 4]) {
      g.box(stX + ox, 20, stZ + oz, stX + ox, 29, stZ + oz, ironCol, 'iron');
    }
  }
  g.box(stX - 5, 30, stZ - 5, stX + 5, 31, stZ + 5, brassCol, 'brass');
  g.box(stX - 4, 32, stZ - 4, stX + 4, 33, stZ + 4, ironCol, 'iron');
  // Short stubby iron flue chimney cap
  g.box(stX - 2, 34, stZ - 2, stX + 2, 41, stZ + 2, ironCol, 'iron');
  g.box(stX - 3, 42, stZ - 3, stX + 3, 43, stZ + 3, brassCol, 'brass');

  // Crossed mountaineering wooden skis & brass vent collar on rear tent wall (back 3/4 charm!)
  drawBeam6(g, 42, 12, 19, 64, 48, 20, cedarDeckXZ, 'timber', 1, 0, 1);
  drawBeam6(g, 66, 12, 19, 44, 48, 20, cedarDeckXZ, 'timber', 1, 0, 1);
  g.box(52, 60, 20, 59, 67, 21, brassCol, 'brass');
  g.box(54, 62, 20, 57, 65, 21, ironCol, 'iron');

  // Wooden A-frame climbing gear rack holding 3 iron ice-axes & coiled climbing rope!
  const rkX0 = 92;
  const rkX1 = 116;
  const rkZ = 34;
  drawBeam6(g, rkX0, 12, rkZ - 5, rkX0, 40, rkZ, cedarBeam, 'timber', 1, 1, 1);
  drawBeam6(g, rkX0, 12, rkZ + 5, rkX0, 40, rkZ, cedarBeam, 'timber', 1, 1, 1);
  drawBeam6(g, rkX1, 12, rkZ - 5, rkX1, 40, rkZ, cedarBeam, 'timber', 1, 1, 1);
  drawBeam6(g, rkX1, 12, rkZ + 5, rkX1, 40, rkZ, cedarBeam, 'timber', 1, 1, 1);
  g.box(rkX0 - 1, 35, rkZ - 1, rkX1 + 1, 38, rkZ + 1, cedarBeam, 'timber');
  g.box(rkX0, 12, rkZ + 3, rkX1, 14, rkZ + 5, cedarBeam, 'timber'); // toe rest rail
  // 3 racked mountaineer ice-axes
  drawIceAxe(g, 96, 12, rkZ + 4, cedarBeam, ironCol, furDark);
  drawIceAxe(g, 102, 12, rkZ + 4, cedarBeam, ironCol, furDark);
  drawIceAxe(g, 108, 12, rkZ + 4, cedarBeam, ironCol, furDark);
  // Coiled mountaineer climbing rope resting beside rack + hanging rope coil on peg
  drawRopeCoil(g, 114, 12, 46, 4.4, 4, ropeCol, 'fabric', 1.8);
  g.box(rkX1 + 1, 34, rkZ, rkX1 + 4, 35, rkZ + 1, cedarBeam, 'timber');
  g.box(rkX1 + 2, 26, rkZ - 2, rkX1 + 4, 33, rkZ + 2, ropeCol, 'fabric');

  // Stacked firewood log pile along rear deck corner
  for (let row = 0; row < 3; row += 1) {
    const wy = 12 + row * 4;
    for (let lx = 90 + row * 2; lx <= 106 - row * 2; lx += 4) {
      g.box(lx, wy, 20, lx + 3, wy + 3, 27, pineLog, 'timber');
      g.box(lx, wy, 27, lx + 3, wy + 3, 27, endgrainCol, 'endgrain');
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Grounded Wooden Supply Sled on Snowy East Shoulder
  // ---------------------------------------------------------------------------
  const slX0 = 126;
  const slX1 = 140;
  const slZ0 = 56;
  const slZ1 = 88;
  // Curved iron-shod twin runners grounded cleanly on y = 2
  for (const rx of [slX0 + 1, slX1 - 2]) {
    g.box(rx, 2, slZ0, rx + 1, 3, slZ1 - 4, ironCol, 'iron');
    g.box(rx, 4, slZ0, rx + 1, 6, slZ1 - 4, cedarBeam, 'timber');
    // Upward curved front ski tip
    drawBeam6(g, rx, 3, slZ1 - 4, rx, 11, slZ1 + 3, cedarBeam, 'timber', 1, 1, 1);
    drawBeam6(g, rx, 2, slZ1 - 4, rx, 10, slZ1 + 2, ironCol, 'iron', 1, 0, 0);
  }
  // Cross slats & slatted sled bed
  for (let z = slZ0 + 2; z <= slZ1 - 6; z += 4) {
    g.box(slX0, 7, z, slX1, 8, z + 2, cedarDeckXZ, 'timber');
  }
  g.box(slX0, 6, slZ0 + 1, slX1, 6, slZ1 - 5, cedarBeam, 'timber');
  // Cargo strapped onto sled: expedition crate + rolled crimson canvas bundle + rope lashing
  drawCrate(g, slX0 + 2, 9, slZ0 + 3, slX1 - 2, 18, slZ0 + 15, cedarBeam, endgrainCol, ironCol);
  g.box(slX0 + 2, 9, slZ0 + 17, slX1 - 2, 15, slZ1 - 8, crimsonCanvas, 'fabric');
  g.box(slX0 + 1, 11, slZ0 + 19, slX1 - 1, 12, slZ0 + 20, ropeCol, 'fabric');
  g.box(slX0 + 1, 11, slZ1 - 11, slX1 - 1, 12, slZ1 - 10, ropeCol, 'fabric');
  // Grounded tow rope looping forward into snow
  drawBeam6(g, slX0 + 1, 8, slZ1 + 1, slX0 + 5, 2, slZ1 + 8, ropeCol, 'fabric', 1, 1, 1);
  drawBeam6(g, slX1 - 2, 8, slZ1 + 1, slX1 - 5, 2, slZ1 + 8, ropeCol, 'fabric', 1, 1, 1);
  g.box(slX0 + 4, 2, slZ1 + 7, slX1 - 4, 3, slZ1 + 9, cedarBeam, 'timber');

  // ---------------------------------------------------------------------------
  // 6. Braced Alpine Signal Mast, Pennant & Trail Beacon (y = 0..115)
  // ---------------------------------------------------------------------------
  const mpX = 114;
  const mpZ = 22;
  drawRoundPost(g, mpX, mpZ, 0, 96, 2.4, pineLog, endgrainCol, { capEndgrain: true });
  drawBeam6(g, mpX - 8, 12, mpZ, mpX - 1, 36, mpZ, cedarBeam, 'timber', 1, 1, 1);
  drawBeam6(g, mpX, 12, mpZ + 8, mpX, 36, mpZ + 1, cedarBeam, 'timber', 1, 1, 1);
  // Crimson-and-cream expedition pennant waving smoothly east
  g.box(mpX + 2, 74, mpZ - 1, mpX + 4, 92, mpZ + 1, brassCol, 'brass');
  for (let dx = 4; dx <= 22; dx += 1) {
    const waveZ = Math.round(Math.sin(dx * 0.35) * 1.4);
    const halfH = Math.max(2, Math.round(9 * (1 - (dx - 4) / 22)));
    for (let dy = -halfH; dy <= halfH; dy += 1) {
      const py = 83 + dy;
      const isStripe = Math.abs(dy) <= 2;
      const col = isStripe ? creamCanvas(mpX + dx, py, mpZ + waveZ) : crimsonCanvas(mpX + dx, py, mpZ + waveZ);
      g.set(mpX + dx, py, mpZ + waveZ, col, 'fabric');
      g.set(mpX + dx, py, mpZ + waveZ + 1, col, 'fabric');
    }
  }
  // Trail beacon cage crowning mast (`y = 97..115`, odd max!)
  g.box(mpX - 4, 96, mpZ - 4, mpX + 4, 97, mpZ + 4, cedarBeam, 'timber');
  drawBeaconCage(g, mpX, 98, mpZ, {
    capFn: brassCol,
    capMat: 'brass',
    frameFn: ironCol,
    frameMat: 'iron',
    glowFn: stoveGlow,
    halfW: 3,
    coreH: 8,
  });
  g.box(mpX - 1, 112, mpZ - 1, mpX, 115, mpZ, brassCol, 'brass');

  return g;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishExpeditionHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}
