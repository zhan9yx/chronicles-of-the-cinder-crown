/**
 * @file src/content/packs/props_wilds/wilderness_ecological_landmarks/wld_eco_frozen_shipwreck_prow.js
 * Frozen Shipwreck Prow (`alpine_frost_ridge` / `coastal_saltmarsh_harbor`).
 *
 * Sculpted at VS = 0.05m (~7.6m x 4.6m x 5.4m tall) featuring:
 * - Fractured cyan-cerulean glacier ice blocks & wet dark coastal slate rocks gripping the hull
 * - Splintered ancient oak ship-prow tilted upward ~27 deg toward +X with visible curved internal ribs
 * - Jagged broken clinker planking ending aft in pale exposed `endgrain` splinters
 * - Carved tarnished-brass sea-serpent figurehead prow ornament & frosted amber bow storm-lantern
 * - Snapped foremast spar, tilted yardarm, wind-frozen tattered billowing canvas sail, and frost stays
 * - Heavy forged-iron anchor chain cascading continuously from hawsepipe to an ice-locked fluke anchor
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback-matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  clamp,
  drawBeam,
  drawCap,
  drawChain,
  drawGroundPad,
  drawHangingLantern,
  drawIcicleCluster,
  drawRockMound,
  drawRopeLashing,
  hash2,
  hash3,
  mixHex,
  shadeHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const entryId = 'wld_eco_frozen_shipwreck_prow';
export const VOXEL_SIZE_METERS = 0.05;
export const PRIMARY_SUB_BIOME = 'alpine_frost_ridge';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ice',
  'snow',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'fabric',
  'thatch',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 166;
  const dimY = 122;
  const dimZ = 108;
  const cx = 78;
  const cz = 54;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const coastalSlate = (x, y, z) => {
    const strata = Math.sin(y * 0.25 + x * 0.14 - z * 0.11);
    const base = strata > 0.3 ? 0x454f59 : strata < -0.35 ? 0x262c33 : 0x343c44;
    return shadeHex(base, 0.94 + hash3(x, y, z, 709) * 0.12);
  };
  const glacierIce = (x, y, z) => {
    const facet = Math.sin(x * 0.19 - y * 0.14 + z * 0.22);
    const lift = clamp(y / 38, 0, 1);
    const deep = mixHex(0x286a88, 0x6ac0de, lift * 0.72 + (facet > 0.25 ? 0.28 : 0));
    return facet > 0.62 ? mixHex(deep, 0xc0eeff, 0.55) : deep;
  };
  const snowColor = (x, y, z) => {
    const drift = Math.sin(x * 0.12 + z * 0.15) * 0.04;
    return shadeHex(0xd4e2ee, 0.96 + drift + hash3(x, y, z, 719) * 0.04);
  };
  const oakHull = paint('timber', 0x6f553d, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.11 });
  const oakDark = paint('timber', 0x3d2e22, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 });
  const deckOak = paint('timber', 0x826549, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.10 });
  const splinterEnd = paint('endgrain', 0xb68d5f, { variance: 0.11 });
  const brassTarnish = paint('metal', 0xa68340, { variance: 0.09 });
  const brassVerdigris = paint('metal', 0x4e8377, { variance: 0.10 });
  const ironRusted = paint('metal', 0x393e46, { variance: 0.10 });
  const ropeFrost = paint('thatch', 0xb4afa2, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 });
  const sailCanvas = (x, y, z) => {
    const stripe = ((Math.floor((x + y * 0.25) / 5)) & 1) === 0;
    const frostTint = clamp((y - 68) / 36, 0, 1) * 0.28 + (hash3(x, y, z, 743) > 0.72 ? 0.22 : 0);
    const base = stripe ? 0xd2cbb8 : 0xb3ab99;
    return mixHex(base, 0xbfdcf0, frostTint);
  };
  const lanternGlow = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffa638 : 0xffd570;

  const setSafe = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, col, mat);
  };

  // Tilted ship-frame transform: local `lx` aft-to-bow (-40..+60), `ly` keel-to-rail (0..34), `lz` port-to-starboard
  const pitch = 0.45; // ~26 degrees upward toward +X!
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const pivotX = cx - 8;
  const pivotY = 20;

  const shipToWorld = (lx, ly, lz) => [
    pivotX + lx * cosP - ly * sinP,
    pivotY + lx * sinP + ly * cosP,
    cz + lz,
  ];
  const worldToShip = (wx, wy, wz) => {
    const dx = wx - pivotX;
    const dy = wy - pivotY;
    return [
      dx * cosP + dy * sinP,
      -dx * sinP + dy * cosP,
      wz - cz,
    ];
  };

  // -------------------------------------------------------------------------
  // 1. Dark Coastal Slate Rocks & Fractured Glacier Ice Basin (y = 0..28)
  // -------------------------------------------------------------------------
  drawGroundPad(g, cx, cz, 70, 42, 1, coastalSlate, 'stone', {
    edgeColorFn: snowColor,
    edgeMatKey: 'snow',
    pebbleColorFn: glacierIce,
    pebbleMatKey: 'ice',
    seed: 751,
  });

  // Heavy coastal rock ledges anchoring stern breach & forward anchor shelf
  const rockClusters = [
    [cx - 46, cz - 14, 18, 16, 15],
    [cx - 44, cz + 18, 19, 14, 16],
    [cx - 22, cz - 24, 15, 18, 13],
    [cx + 12, cz + 26, 17, 13, 14],
    [cx + 46, cz + 16, 14, 11, 13],
  ];
  for (let i = 0; i < rockClusters.length; i += 1) {
    const [rx, rz, wx, wy, wz] = rockClusters[i];
    drawRockMound(g, rx, 0, rz, wx, wy, wz, coastalSlate, {
      matKey: 'stone',
      topFn: snowColor,
      topMat: 'snow',
      topThreshold: 0.56,
      seed: 761 + i * 11,
    });
  }

  // Faceted tilted glacier ice slabs heaving upward around the ship hull!
  const stampIceSlab = (bx, by, bz, len, wid, hgt, tiltX, tiltZ) => {
    for (let y = 0; y <= hgt; y += 1) {
      const t = y / Math.max(1, hgt);
      const sx = bx + tiltX * y;
      const sz = bz + tiltZ * y;
      const rw = wid * (1 - t * 0.42);
      const rl = len * (1 - t * 0.34);
      const ri = Math.ceil(Math.max(rw, rl) + 1);
      for (let dz = -ri; dz <= ri; dz += 1) {
        for (let dx = -ri; dx <= ri; dx += 1) {
          const d = Math.max(Math.abs(dx) / Math.max(1, rl), Math.abs(dz) / Math.max(1, rw));
          if (d <= 0.92 && Math.abs(dx) / rl + Math.abs(dz) / rw <= 1.38) {
            const wy = Math.round(by + y);
            const wx = Math.round(sx + dx);
            const wz = Math.round(sz + dz);
            const isSnowCap = t > 0.86 && d < 0.72 && hash2(wx, wz, 787) > 0.42;
            setSafe(wx, wy, wz, isSnowCap ? snowColor(wx, wy, wz) : glacierIce(wx, wy, wz), isSnowCap ? 'snow' : 'ice');
          }
        }
      }
    }
  };

  stampIceSlab(cx - 28, 0, cz + 22, 16, 10, 26, -0.35, -0.22);
  stampIceSlab(cx - 10, 0, cz - 26, 18, 11, 30, 0.25, 0.30);
  stampIceSlab(cx + 22, 0, cz - 22, 15, 9, 28, -0.28, 0.26);
  stampIceSlab(cx + 38, 0, cz - 14, 12, 8, 20, 0.32, 0.18);
  stampIceSlab(cx + 28, 0, cz + 24, 13, 9, 19, -0.18, -0.20);
  stampIceSlab(cx - 56, 0, cz + 2, 15, 13, 18, 0.24, 0.08);
  stampIceSlab(cx + 52, 0, cz + 2, 12, 10, 14, 0.28, -0.05);

  // -------------------------------------------------------------------------
  // 2. Tilted Splintered Ancient Timber Ship-Prow (Hull, Ribs & Deck)
  // -------------------------------------------------------------------------
  const hullHalfWidthAt = (lx, ly) => {
    // Taper smoothly aft-to-sharp clipper bow at lx = 48
    const u = clamp((lx + 42) / 90, 0, 1);
    const bowTaper = Math.pow(Math.max(0, 1 - Math.pow(u, 1.55)), 0.72);
    const flare = clamp(ly / 26, 0, 1);
    return 2.0 + bowTaper * (14.5 + flare * 11.5);
  };

  // Sample hull shell, keel, deck & jagged splintered break in world space for crisp watertight voxels!
  for (let wy = 1; wy <= 88; wy += 1) {
    for (let wz = 12; wz <= dimZ - 12; wz += 1) {
      for (let wx = 12; wx <= dimX - 12; wx += 1) {
        const [lx, ly, lz] = worldToShip(wx, wy, wz);
        if (lx < -44 || lx > 51 || ly < -4 || ly > 36) continue;

        const hw = hullHalfWidthAt(lx, Math.max(0, ly));
        const absZ = Math.abs(lz);

        // Jagged staggered splintered break edge near aft end (lx around -42..-26)
        const plankRow = Math.floor((ly + 4) / 3);
        const breakX = -38 + hash2(plankRow, lz > 0 ? 1 : 2, 811) * 14 + (absZ > hw * 0.65 ? 5 : 0);
        // Deliberate hull side breach revealing interior timber ribs!
        const isBreach = lx > -18 && lx < 4 && ly > 7 && ly < 21 && lz > 0 && Math.abs(lx + 7) + Math.abs(ly - 14) < 11;

        if (lx < breakX) continue;

        // Heavy curved oak keel timber spine
        if (ly >= -3 && ly <= 3 && absZ <= 2.2 && lx <= 48) {
          setSafe(wx, wy, wz, oakDark(wx, wy, wz), 'timber');
          continue;
        }
        // Sharp clipper stempost sweeping upward at bow (lx = 44..50)
        if (lx >= 42 && lx <= 50 && ly >= 0 && ly <= 32 && absZ <= 2.4) {
          setSafe(wx, wy, wz, oakDark(wx, wy, wz), 'timber');
          continue;
        }

        // Outer clinker hull planking (2-vox thick solid shell)
        const maxLy = lx > 24 ? 32 : 27; // raised forecastle deck near bow!
        const inPlank = ly >= 0 && ly <= maxLy && absZ <= hw && absZ >= hw - 2.3;
        if (inPlank && !isBreach) {
          const isSplinterTip = lx <= breakX + 2.2;
          if (isSplinterTip) {
            setSafe(wx, wy, wz, splinterEnd(wx, wy, wz), 'endgrain');
          } else {
            const isTarLower = ly < 9;
            const isFrostEdge = ly > maxLy - 2 && hash3(wx, wy, wz, 829) > 0.65;
            if (isFrostEdge) {
              setSafe(wx, wy, wz, snowColor(wx, wy, wz), 'snow');
            } else {
              const col = isTarLower ? oakDark(wx, wy, wz) : oakHull(wx, wy, wz);
              setSafe(wx, wy, wz, col, 'timber');
            }
          }
          continue;
        }

        // Exposed heavy curved internal ship ribs every 9 voxels along keel
        const ribMod = ((Math.round(lx) + 60) % 9);
        if (ly >= 1 && ly <= maxLy - 2 && ribMod <= 2 && absZ <= hw - 1.2 && (absZ >= hw - 5.0 || ly <= 4.2)) {
          setSafe(wx, wy, wz, oakDark(wx, wy, wz), 'timber');
          continue;
        }

        // Forecastle deck & lower breached planking deck floor
        const deckLy = lx > 24 ? 27 : 22;
        if (ly >= deckLy - 1.5 && ly <= deckLy + 0.6 && absZ <= hw - 1.8 && lx >= breakX + 4 && lx <= 44) {
          const snowDrift = lz < -hw * 0.25 && hash3(wx, wy, wz, 839) > 0.45;
          setSafe(wx, wy, wz, snowDrift ? snowColor(wx, wy, wz) : deckOak(wx, wy, wz), snowDrift ? 'snow' : 'timber');
          continue;
        }

        // Bulwark railing cap posts along upper gunwale
        if (ly >= maxLy && ly <= maxLy + 3.0 && absZ <= hw && absZ >= hw - 1.8 && lx >= -18 && lx <= 45 && (Math.round(lx) % 7) <= 1) {
          setSafe(wx, wy, wz, oakDark(wx, wy, wz), 'timber');
        }
      }
    }
  }

  // Thick icicles clinging beneath the raised keel overhang & stempost
  for (const [ilx, ily, ilz, cnt, maxL] of [
    [32, 0, 0, 4, 15],
    [18, 0, 6, 3, 12],
    [18, 0, -6, 3, 12],
    [42, 6, 0, 3, 14],
  ]) {
    const wp = shipToWorld(ilx, ily, ilz);
    drawIcicleCluster(g, Math.round(wp[0]), Math.round(wp[1]), Math.round(wp[2]), cnt, maxL, glacierIce, 853 + ilx);
  }

  // -------------------------------------------------------------------------
  // 3. Tapered Bowsprit Spar, Tarnished-Brass Figurehead & Amber Bow Lantern
  // -------------------------------------------------------------------------
  const spritBase = shipToWorld(44, 28, 0);
  const spritTip = shipToWorld(74, 38, 0);
  drawBeam(g, spritBase, spritTip, 2.3, 0.9, (x, y, z, t) => (t > 0.85 ? splinterEnd(x, y, z) : oakDark(x, y, z)), 'timber');
  // Iron reinforcement bands along bowsprit
  for (const bt of [0.22, 0.52, 0.78]) {
    const bx = spritBase[0] + (spritTip[0] - spritBase[0]) * bt;
    const by = spritBase[1] + (spritTip[1] - spritBase[1]) * bt;
    drawCap(g, bx, by, cz, 2.3 - bt * 0.9, ironRusted, 'iron');
  }

  // Sculpted Tarnished-Brass Sea-Serpent Prow Ornament (Figurehead!)
  const figBase = shipToWorld(48, 17, 0);
  const figChest = shipToWorld(56, 21, 0);
  const figHead = shipToWorld(61, 27, 0);
  const figSnout = shipToWorld(65, 26, 0);
  drawBeam(g, figBase, figChest, 3.2, 2.8, brassTarnish, 'brass');
  drawBeam(g, figChest, figHead, 2.6, 2.4, (x, y, z, t) => (t > 0.5 ? brassTarnish(x, y, z) : brassVerdigris(x, y, z)), 'brass');
  drawBeam(g, figHead, figSnout, 1.9, 1.1, brassTarnish, 'brass');
  // Swept-back crested sea-serpent horns & cheek fins
  for (const side of [-1, 1]) {
    drawBeam(
      g,
      [figHead[0], figHead[1] + 1, figHead[2] + side * 1.5],
      [figHead[0] - 6, figHead[1] + 6, figHead[2] + side * 3.8],
      1.3,
      0.55,
      brassVerdigris,
      'brass'
    );
    // Flared brass neck wing scroll gripping stempost sides
    drawBeam(
      g,
      [figChest[0], figChest[1], figChest[2] + side * 2.0],
      [figBase[0] - 5, figBase[1] - 2, figBase[2] + side * 3.6],
      1.6,
      0.8,
      brassTarnish,
      'brass'
    );
    // Gleaming serpent eye glint
    setSafe(figHead[0] + 1, figHead[1] + 1, figHead[2] + side * 2, 0x76e8d4, 'emissive_rune');
  }
  // Dorsal ridge crest running down chest to bowsprit strap
  drawBeam(g, [figHead[0] - 2, figHead[1] + 2, cz], [spritBase[0] + 6, spritBase[1] - 1, cz], 1.1, 0.8, brassVerdigris, 'brass');

  // Frosted brass storm-lantern hanging clearly beneath bowsprit collar (warm amber vs glacier cyan!)
  const lantPos = [Math.round(spritBase[0] + 19), Math.round(spritBase[1] + 5), cz];
  drawBeam(g, [lantPos[0], lantPos[1] + 2, cz], [lantPos[0], lantPos[1] - 4, cz], 0.7, 0.7, ironRusted, 'iron');
  drawHangingLantern(g, lantPos[0], lantPos[1] - 5, cz, 8, 2.3, ironRusted, lanternGlow, { glowMat: 'emissive_rune' });

  // -------------------------------------------------------------------------
  // 4. Snapped Foremast Spar, Tilted Yardarm & Stiff Wind-Frozen Tattered Sail
  // -------------------------------------------------------------------------
  const mastBase = shipToWorld(-2, 16, 0);
  const mastTop = [mastBase[0] - 14, 106, cz]; // ~5.30m snapped mast top!
  drawBeam(g, mastBase, mastTop, 3.6, 2.2, (x, y, z, t) => (t > 0.90 ? splinterEnd(x, y, z) : oakHull(x, y, z)), 'timber');
  // Jagged splintered broken mast prongs at top!
  drawBeam(g, [mastTop[0] - 1, mastTop[1] - 1, cz - 1], [mastTop[0] - 2, mastTop[1] + 6, cz - 1], 1.2, 0.5, splinterEnd, 'endgrain');
  drawBeam(g, [mastTop[0] + 1, mastTop[1] - 2, cz + 1], [mastTop[0] + 2, mastTop[1] + 3, cz + 1], 1.0, 0.45, splinterEnd, 'endgrain');
  // Iron mast hoops & frost-rimed rope lashing
  for (const mt of [0.35, 0.62, 0.80]) {
    const mx = mastBase[0] + (mastTop[0] - mastBase[0]) * mt;
    const my = mastBase[1] + (mastTop[1] - mastBase[1]) * mt;
    drawRopeLashing(g, mx, my, cz, 3.2 - mt * 0.7, 1, ironRusted, 'iron');
  }

  // Tilted cross-yard spar lashed to upper foremast (tilted dramatically port-down / starboard-up)
  const yardMid = [
    Math.round(mastBase[0] + (mastTop[0] - mastBase[0]) * 0.72),
    Math.round(mastBase[1] + (mastTop[1] - mastBase[1]) * 0.72),
    cz,
  ];
  const yardPort = [yardMid[0] - 4, yardMid[1] - 6, cz - 30];
  const yardStbd = [yardMid[0] + 2, yardMid[1] + 8, cz + 28];
  drawBeam(g, yardPort, yardStbd, 1.5, 1.4, (x, y, z, t) => (t < 0.08 || t > 0.92 ? splinterEnd(x, y, z) : oakDark(x, y, z)), 'timber');
  drawRopeLashing(g, yardMid[0], yardMid[1], cz, 3.4, 3, ropeFrost, 'thatch');

  // Stiff wind-frozen tattered billowing canvas sail hanging from tilted yardarm!
  // Curving sharply rearward (-X) like a gale froze the wet canvas solid!
  const uSteps = 44;
  const vSteps = 34;
  let prevColPts = null;
  for (let iu = 0; iu <= uSteps; iu += 1) {
    const u = iu / uSteps;
    const topX = yardPort[0] + (yardStbd[0] - yardPort[0]) * u;
    const topY = yardPort[1] + (yardStbd[1] - yardPort[1]) * u;
    const topZ = yardPort[2] + (yardStbd[2] - yardPort[2]) * u;
    // Asymmetric wind-torn jagged bottom edge
    const tearFactor = 0.42 + Math.sin(u * Math.PI) * 0.50 + Math.sin(u * 13.0) * 0.14;
    const maxLen = Math.round(38 * tearFactor);
    const curColPts = [];
    let prevPt = null;

    for (let iv = 0; iv <= vSteps; iv += 1) {
      const v = iv / vSteps;
      const len = v * maxLen;
      // Billow gracefully backward (-X) and slightly port
      const billowX = -Math.sin(v * Math.PI * 0.88) * (14 + Math.sin(u * Math.PI) * 8) - v * 6;
      const flutter = Math.sin(u * 9.0 + v * 5.0) * 1.4 * v;
      const px = Math.round(topX + billowX + flutter);
      const py = Math.round(topY - len);
      const pz = Math.round(topZ);
      const curPt = [px, py, pz];

      // Cut narrow wind-ripped vertical slots only near bottom tattered ribbons
      const isTornHole = v > 0.72 && Math.sin(u * 19.0) > 0.45 && v > 0.72 + (1 - Math.abs(Math.sin(u * 19.0))) * 0.25;
      if (!isTornHole) {
        if (prevPt) {
          drawBeam(g, prevPt, curPt, 0.55, 0.55, sailCanvas, 'fabric');
        } else {
          setSafe(px, py, pz, sailCanvas(px, py, pz), 'fabric');
        }
        // Horizontal stitch bridging to previous column for watertight sheet & zero pruning!
        if (prevColPts && prevColPts[iv] && v < 0.74) {
          drawBeam(g, prevColPts[iv], curPt, 0.5, 0.5, sailCanvas, 'fabric');
        }
        curColPts[iv] = curPt;
      }
      prevPt = curPt;
    }
    prevColPts = curColPts;
  }

  // Frosted rope rigging stays linking masthead -> bowsprit & yardarm -> deck gunwales (6-connected!)
  const deckPortRail = shipToWorld(28, 30, -14);
  const deckStbdRail = shipToWorld(28, 30, 14);
  drawBeam(g, [mastTop[0], mastTop[1] - 6, cz], [spritTip[0] - 8, spritTip[1] - 2, cz], 0.55, 0.55, ropeFrost, 'thatch', { bendY: -3.5 });
  drawBeam(g, [yardPort[0] + 1, yardPort[1] + 1, yardPort[2] + 2], deckPortRail, 0.5, 0.5, ropeFrost, 'thatch', { bendY: -3.0 });
  drawBeam(g, [yardStbd[0] - 1, yardStbd[1] - 1, yardStbd[2] - 2], deckStbdRail, 0.5, 0.5, ropeFrost, 'thatch', { bendY: -3.0 });

  // -------------------------------------------------------------------------
  // 5. Frozen Heavy Iron Anchor & Continuous Chain into Ice Shelf (+Z/+X)
  // -------------------------------------------------------------------------
  const hawse = shipToWorld(38, 22, 10);
  const anchorCrown = [cx + 42, 4, cz + 26];
  // Hawsepipe iron ring on starboard bow
  drawCap(g, hawse[0], hawse[1], hawse[2], 2.0, ironRusted, 'iron');
  // Continuous 6-connected chain cascading straight from bow down into glacier rock shelf!
  drawChain(g, [hawse[0], hawse[1], hawse[2]], [anchorCrown[0], 20, anchorCrown[2]], 5.5, ironRusted, 'iron');
  // Massive classic fluke iron anchor planted solidly in frost rock at y = 0..21
  drawBeam(g, [anchorCrown[0], 2, anchorCrown[2]], [anchorCrown[0], 21, anchorCrown[2]], 1.4, 1.3, ironRusted, 'iron');
  // Cross-stock timber/iron bar near top shank
  drawBeam(g, [anchorCrown[0] - 6, 17, anchorCrown[2] - 1], [anchorCrown[0] + 6, 17, anchorCrown[2] + 1], 1.2, 1.2, oakDark, 'timber');
  // Curved anchor arms & broad barbed flukes locked in ice
  for (const side of [-1, 1]) {
    drawBeam(
      g,
      [anchorCrown[0], 3, anchorCrown[2]],
      [anchorCrown[0] + side * 8, 10, anchorCrown[2] + side * 2],
      1.3,
      1.1,
      ironRusted,
      'iron',
      { bendY: -2.8 }
    );
    g.box(
      anchorCrown[0] + side * 8 - 1,
      9,
      anchorCrown[2] + side * 2 - 2,
      anchorCrown[0] + side * 8 + 1,
      12,
      anchorCrown[2] + side * 2 + 2,
      ironRusted,
      'iron'
    );
  }
  // Translucent ice cuff locking anchor crown directly onto y = 0 rock
  stampIceSlab(anchorCrown[0], 0, anchorCrown[2] + 1, 7, 6, 11, -0.1, 0.08);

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
