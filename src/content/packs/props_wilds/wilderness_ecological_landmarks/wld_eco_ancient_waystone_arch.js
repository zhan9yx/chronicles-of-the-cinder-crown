/**
 * @file src/content/packs/props_wilds/wilderness_ecological_landmarks/wld_eco_ancient_waystone_arch.js
 * Ancient Overgrown Waystone Milestone Archway (`windward_meadows` / `alluvial`).
 *
 * Sculpted at VS = 0.05m (~5.2m x 3.2m x 5.0m tall) featuring:
 * - Overgrown mossy limestone road-corridor cobble apron with wheel-rut curbing
 * - Twin battered ashlar milestone piers with stepped plinths, corner quoins, and carved distance tablet
 * - Deeply carved vaulted lantern alcove with hanging forged-iron amber waystone lantern
 * - Semicircular radial voussoir stone arch crowned with a Morningstar sunburst polity crest keystone
 * - Scrolled forged-iron outer bracket suspending a weathered bronze/verdigris trail-bell with pull-cord
 * - Carved stone traveler bench with folded cerulean cloak and leaning wooden pilgrim staff
 * - Continuous climbing ivy vines, cascading emerald leaf curtains, and roadside wildflower tufts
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
  drawRockMound,
  hash2,
  hash3,
  mixHex,
  shadeHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const entryId = 'wld_eco_ancient_waystone_arch';
export const VOXEL_SIZE_METERS = 0.05;
export const PRIMARY_SUB_BIOME = 'dawncrest_alluvial_farmland';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'brass',
  'iron',
  'foliage',
  'soil',
  'sand',
  'fabric',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 122;
  const dimY = 112;
  const dimZ = 80;
  const cx = 62;
  const cz = 39;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal cause-driven masonry, bronze, wood, and meadow painters
  const limestoneXY = paint('ashlar', 0xc9beab, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 });
  const limestoneZY = paint('ashlar', 0xbcb19d, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.09 });
  const limestoneXZ = paint('ashlar', 0xb5ab97, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.10 });
  const plinthStoneXY = paint('ashlar', 0x6f6c64, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.10 });
  const plinthStoneZY = paint('ashlar', 0x67645d, { plane: 'zy', courseH: 4, blockW: 8, variance: 0.10 });
  const slateTablet = paint('ashlar', 0x3b4048, { plane: 'xy', courseH: 4, blockW: 7, mortar: false, variance: 0.06 });
  const cobbleXZ = paint('ashlar', 0x8d887d, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.12 });
  const roadSand = paint('plaster', 0xb5a17d, { plane: 'xz', variance: 0.09 });
  const soilDuff = paint('plaster', 0x5c4a35, { plane: 'xz', variance: 0.10 });
  const vineWood = paint('timber', 0x4b3828, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.10 });
  const staffWood = paint('timber', 0x6f4f30, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.09 });
  const ironDark = paint('metal', 0x363b42, { variance: 0.08 });
  const bronzeFresh = paint('metal', 0x9c7b3e, { variance: 0.08 });
  const bronzeVerdigris = paint('metal', 0x538474, { variance: 0.10 });
  const crestBrass = paint('metal', 0xc9a049, { variance: 0.07 });
  const cloakBlue = paint('silk', 0x385e7c, { variance: 0.08 });
  const cloakGold = paint('silk', 0xbfa054, { variance: 0.07 });
  const cordTan = paint('thatch', 0x9f8556, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 });

  const mossColor = (x, y, z) => {
    const n = hash3(x, y, z, 107);
    if (n > 0.72) return 0x6b903c;
    if (n > 0.36) return 0x4d732f;
    return 0x355422;
  };
  const ivyColor = (x, y, z) => {
    const n = hash3(x, y, z, 131);
    const heightLift = clamp((y - 25) / 70, 0, 1);
    const base = n > 0.68 ? 0x568c39 : n > 0.30 ? 0x3b6d2c : 0x264b1f;
    return mixHex(base, 0x76a847, heightLift * 0.25);
  };
  const lanternGlow = (x, y, z) => {
    const c = (x + y + z) & 1;
    return c === 0 ? 0xffa634 : 0xffd76e;
  };
  const wildflowerColor = (x, z) => {
    const h = hash2(x, z, 193);
    if (h > 0.66) return 0xe8c547;
    if (h > 0.33) return 0xe6e4d8;
    return 0x9d8fd4;
  };

  const setSafe = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, col, mat);
  };

  // -------------------------------------------------------------------------
  // 1. Overgrown Road-Corridor Cobble & Meadow Shoulder Apron (y = 0..2)
  // -------------------------------------------------------------------------
  drawGroundPad(g, cx, cz, 52, 31, 0, soilDuff, 'soil', {
    edgeColorFn: mossColor,
    edgeMatKey: 'foliage',
    seed: 21,
  });

  // Compacted dusty-sand highway strip passing cleanly through the archway
  for (let z = cz - 31; z <= cz + 31; z += 1) {
    const wobble = Math.sin(z * 0.11) * 1.1;
    for (let x = cx - 26; x <= cx + 26; x += 1) {
      const dist = Math.abs(x - cx - wobble);
      if (dist > 25) continue;
      if (dist <= 20) {
        const edgeFade = dist > 16;
        if (edgeFade && hash2(x, z, 37) > 0.56) {
          setSafe(x, 0, z, mossColor(x, 0, z), 'foliage');
        } else {
          setSafe(x, 0, z, roadSand(x, 0, z), 'sand');
        }
        // Coherent dressed limestone highway flagstones (running-bond 8x6 flat slabs!)
        if (dist <= 15) {
          const row = Math.floor((z + 100) / 7);
          const ox = x + (row & 1) * 4;
          const col = Math.floor((ox + 100) / 9);
          const lx = Math.abs(((ox % 9) + 9) % 9);
          const lz = Math.abs(((z % 7) + 7) % 7);
          const slabHash = hash2(col, row, 53);
          const isSeam = lx === 0 || lz === 0;
          if (isSeam) {
            if (hash2(x, z, 59) > 0.42) {
              setSafe(x, 0, z, mossColor(x, 0, z), 'foliage');
            }
          } else if (slabHash > 0.18) {
            setSafe(x, 0, z, shadeHex(limestoneXZ(x, 0, z), 0.90 + slabHash * 0.16), 'ashlar');
            // Subtle worn raised crown slabs in the dry archway center (flat, cohesive!)
            if (Math.abs(z - cz) < 12 && dist < 12 && slabHash > 0.42 && lx >= 1 && lx <= 7 && lz >= 1 && lz <= 5) {
              setSafe(x, 1, z, shadeHex(limestoneXZ(x, 1, z), 0.94 + slabHash * 0.10), 'ashlar');
            }
          }
        }
      }
    }
  }

  // Mossy turf pillows & low limestone curb boulders framing shoulders
  for (const side of [-1, 1]) {
    drawRockMound(g, cx + side * 42, 0, cz - 16, 6, 4, 5, plinthStoneXY, {
      matKey: 'stone',
      topFn: mossColor,
      topMat: 'foliage',
      topThreshold: 0.45,
      seed: 61 + side,
    });
    drawRockMound(g, cx + side * 44, 0, cz + 14, 5, 3, 5, plinthStoneZY, {
      matKey: 'stone',
      topFn: mossColor,
      topMat: 'foliage',
      topThreshold: 0.50,
      seed: 73 + side,
    });
  }

  // Low worn roadside wheel-rut curb stones
  for (const side of [-1, 1]) {
    for (const czOff of [-22, -14, 15, 23]) {
      const rx = cx + side * 20;
      const rz = cz + czOff;
      g.box(rx - 1, 0, rz - 2, rx + 1, 2, rz + 2, plinthStoneXY, 'stone');
      setSafe(rx, 2, rz, mossColor(rx, 2, rz), 'foliage');
    }
  }

  // -------------------------------------------------------------------------
  // 2. Twin Battered Ashlar Milestone Piers (inner clear opening 2.2m wide!)
  // -------------------------------------------------------------------------
  const pierOffsetX = 28; // inner faces at cx +- 22 (2.2m clear path), outer faces cx +- 34
  const pierHalfW = 6;
  const pierHalfD = 10;
  const impostY = 58;

  for (const side of [-1, 1]) {
    const px = cx + side * pierOffsetX;
    // Broad stepped dark limestone plinth (y = 0..14)
    g.box(px - pierHalfW - 3, 0, cz - pierHalfD - 3, px + pierHalfW + 3, 5, cz + pierHalfD + 3, (x, y, z) => {
      const onZ = Math.abs(z - cz) >= pierHalfD + 2;
      if (y === 5 && hash2(x, z, 83 + side) > 0.60) return mossColor(x, y, z);
      return onZ ? plinthStoneXY(x, y, z) : plinthStoneZY(x, y, z);
    }, 'stone');
    // Moss accents seated on plinth ledge
    for (let z = cz - pierHalfD - 3; z <= cz + pierHalfD + 3; z += 1) {
      for (let x = px - pierHalfW - 3; x <= px + pierHalfW + 3; x += 1) {
        const edge = Math.abs(x - px) === pierHalfW + 3 || Math.abs(z - cz) === pierHalfD + 3;
        if (edge && hash2(x, z, 97 + side) > 0.56) {
          setSafe(x, 6, z, mossColor(x, 6, z), 'foliage');
        }
      }
    }
    g.box(px - pierHalfW - 2, 6, cz - pierHalfD - 2, px + pierHalfW + 2, 13, cz + pierHalfD + 2, (x, y, z) => (
      Math.abs(z - cz) >= pierHalfD + 1 ? plinthStoneXY(x, y, z) : plinthStoneZY(x, y, z)
    ), 'stone');
    // Chamfered water-table molding (y = 14)
    g.box(px - pierHalfW - 2, 14, cz - pierHalfD - 2, px + pierHalfW + 2, 14, cz + pierHalfD + 2, limestoneXZ, 'ashlar');

    // Main coursed warm ashlar pier shaft (y = 15..54)
    for (let y = 15; y <= 54; y += 1) {
      const isBand = y === 34 || y === 35;
      const bw = isBand ? pierHalfW + 1 : pierHalfW;
      const bd = isBand ? pierHalfD + 1 : pierHalfD;
      for (let z = cz - bd; z <= cz + bd; z += 1) {
        for (let x = px - bw; x <= px + bw; x += 1) {
          const isCorner = Math.abs(x - px) >= bw - 1 && Math.abs(z - cz) >= bd - 1;
          const courseIdx = Math.floor((y - 15) / 5);
          const isQuoin = isCorner && (courseIdx & 1) === 0;
          const dampShade = y < 22 ? 0.88 + (y - 15) * 0.015 : 1.0;
          const baseCol = Math.abs(z - cz) >= bd - 1 ? limestoneXY(x, y, z) : limestoneZY(x, y, z);
          const col = isQuoin ? shadeHex(0xd4cab6, dampShade) : shadeHex(baseCol, dampShade);
          setSafe(x, y, z, col, 'ashlar');
        }
      }
    }

    // Subtle proud corner quoin ears alternating every 5 voxels
    for (let y = 15; y <= 52; y += 1) {
      const courseIdx = Math.floor((y - 15) / 5);
      if ((courseIdx & 1) !== 0 || (y - 15) % 5 === 4) continue;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          setSafe(px + sx * (pierHalfW + 1), y, cz + sz * pierHalfD, 0xd8ceba, 'ashlar');
          setSafe(px + sx * pierHalfW, y, cz + sz * (pierHalfD + 1), 0xd2c7b2, 'ashlar');
        }
      }
    }

    // Projecting stepped impost capital cornice (y = 55..59)
    g.box(px - pierHalfW - 1, 55, cz - pierHalfD - 1, px + pierHalfW + 1, 56, cz + pierHalfD + 1, limestoneXZ, 'ashlar');
    g.box(px - pierHalfW - 2, 57, cz - pierHalfD - 2, px + pierHalfW + 2, impostY, cz + pierHalfD + 2, (x, y, z) => (
      y === impostY ? shadeHex(limestoneXZ(x, y, z), 1.05) : plinthStoneXY(x, y, z)
    ), 'ashlar');
  }

  // Left pier carved milestone tablet on front (+Z) & rear (-Z) faces
  const lpX = cx - pierOffsetX;
  for (const dirZ of [1, -1]) {
    const faceZ = cz + dirZ * pierHalfD;
    g.clearBox(lpX - 3, 24, faceZ - dirZ, lpX + 3, 44, faceZ + dirZ);
    // Recessed dark slate carved tablet stone
    g.box(lpX - 3, 24, faceZ - dirZ, lpX + 3, 44, faceZ - dirZ, slateTablet, 'stone');
    // Pale dressed frame border
    g.box(lpX - 4, 23, faceZ, lpX - 4, 45, faceZ + dirZ, limestoneXY, 'ashlar');
    g.box(lpX + 4, 23, faceZ, lpX + 4, 45, faceZ + dirZ, limestoneXY, 'ashlar');
    g.box(lpX - 4, 23, faceZ, lpX + 4, 23, faceZ + dirZ, limestoneXZ, 'ashlar');
    g.box(lpX - 4, 45, faceZ, lpX + 4, 45, faceZ + dirZ, limestoneXZ, 'ashlar');
    // Inlaid weathered brass compass arrow & milestone distance ticks
    for (let y = 27; y <= 40; y += 1) {
      setSafe(lpX, y, faceZ, crestBrass(lpX, y, faceZ), 'brass');
    }
    setSafe(lpX - 1, 39, faceZ, crestBrass(lpX - 1, 39, faceZ), 'brass');
    setSafe(lpX + 1, 39, faceZ, crestBrass(lpX + 1, 39, faceZ), 'brass');
    setSafe(lpX - 2, 38, faceZ, crestBrass(lpX - 2, 38, faceZ), 'brass');
    setSafe(lpX + 2, 38, faceZ, crestBrass(lpX + 2, 38, faceZ), 'brass');
    for (const ty of [28, 32, 36]) {
      setSafe(lpX - 2, ty, faceZ, bronzeFresh(lpX - 2, ty, faceZ), 'brass');
      setSafe(lpX + 2, ty, faceZ, bronzeFresh(lpX + 2, ty, faceZ), 'brass');
    }
  }

  // Right pier recessed vaulted lantern alcove (open toward +Z and slightly inward)
  const rpX = cx + pierOffsetX;
  const alcBot = 24;
  const alcTop = 41;
  g.clearBox(rpX - 3, alcBot + 1, cz + 2, rpX + 3, alcTop - 3, cz + pierHalfD + 2);
  // Arched alcove head recess
  for (let dx = -3; dx <= 3; dx += 1) {
    const hAdd = Math.round(Math.sqrt(Math.max(0, 9 - dx * dx)) * 0.9);
    g.clearBox(rpX + dx, alcTop - 3, cz + 2, rpX + dx, alcTop - 3 + hAdd, cz + pierHalfD + 2);
  }
  // Solid recessed stone sill extending deep & projecting forward
  g.box(rpX - 4, alcBot - 1, cz + 1, rpX + 4, alcBot, cz + pierHalfD + 2, limestoneXZ, 'ashlar');
  // Carved dark back panel inside alcove for warm lantern contrast
  g.box(rpX - 3, alcBot + 1, cz + 1, rpX + 3, alcTop, cz + 1, slateTablet, 'stone');
  // Forged iron hook & hanging warm amber waystone lantern welded directly to alcove arch crown!
  drawBeam(g, [rpX, alcTop + 1, cz + 6], [rpX, alcTop - 2, cz + 6], 0.6, 0.6, ironDark, 'iron');
  drawHangingLantern(g, rpX, alcTop - 3, cz + 6, 8, 2.2, ironDark, lanternGlow, { glowMat: 'emissive_rune' });
  // Small drip sill molding under alcove
  g.box(rpX - 5, alcBot - 2, cz + pierHalfD, rpX + 5, alcBot - 2, cz + pierHalfD + 1, plinthStoneXY, 'stone');

  // -------------------------------------------------------------------------
  // 3. Semicircular Voussoir Stone Archway & Keystone Polity Crest (y = 58..100)
  // -------------------------------------------------------------------------
  const archCenterY = 58;
  const innerR = 22;
  const outerR = 31;
  const archHalfD = 9;

  for (let y = archCenterY; y <= archCenterY + outerR + 6; y += 1) {
    for (let x = cx - pierOffsetX - pierHalfW; x <= cx + pierOffsetX + pierHalfW; x += 1) {
      const dx = x - cx;
      const dy = y - archCenterY;
      const r = Math.hypot(dx, dy);
      const isSpandrelTop = y <= archCenterY + outerR + 1 && Math.abs(dx) <= pierOffsetX + pierHalfW - 1;

      if (r < innerR) continue; // wide open vaulted highway passage!

      if (r <= outerR) {
        // Distinct radial alternating voussoir stone blocks!
        const ang = Math.atan2(dy, dx);
        const voussoirIdx = Math.floor((ang / Math.PI) * 13);
        const isMortar = Math.abs(((ang / Math.PI) * 13) - voussoirIdx - 0.5) > 0.45;
        const proud = (voussoirIdx & 1) === 0 ? 1 : 0;
        const dMax = archHalfD + proud;
        const vColBase = (voussoirIdx & 1) === 0 ? 0xd4c9b4 : 0xb2a690;
        for (let z = cz - dMax; z <= cz + dMax; z += 1) {
          const isFace = Math.abs(z - cz) >= dMax - 1;
          const isSoffit = r < innerR + 1.8;
          let col = isMortar ? 0x5c574d : vColBase;
          if (isSoffit) col = shadeHex(col, 0.78);
          else if (isFace && (voussoirIdx & 1) === 0 && r > outerR - 2.2) col = shadeHex(col, 1.06);
          setSafe(x, y, z, col, 'ashlar');
        }
      } else if (isSpandrelTop) {
        // Weathered stepped ashlar spandrel masonry filling shoulders cleanly
        const edgeBreak = Math.abs(dx) > 25 && y > archCenterY + outerR - 2 && hash2(x, y, 127) > 0.52;
        if (edgeBreak) continue;
        for (let z = cz - (archHalfD - 1); z <= cz + (archHalfD - 1); z += 1) {
          const onZ = Math.abs(z - cz) >= archHalfD - 2;
          const col = onZ ? limestoneXY(x, y, z) : limestoneZY(x, y, z);
          setSafe(x, y, z, shadeHex(col, y > archCenterY + outerR - 2 ? 0.94 : 1.0), 'ashlar');
        }
      }
    }
  }

  // Molded cornice parapet cap across top of arch bridge (weathered slight notch at far right)
  for (let x = cx - 34; x <= cx + 33; x += 1) {
    const dx = Math.abs(x - cx);
    const isBrokenNotch = x > cx + 22 && x < cx + 28;
    const capY = archCenterY + outerR + 2;
    if (isBrokenNotch) {
      setSafe(x, capY - 1, cz, mossColor(x, capY, cz), 'foliage');
      continue;
    }
    const zSpan = dx < 12 ? archHalfD + 2 : archHalfD + 1;
    g.box(x, capY, cz - zSpan, x, capY + 1, cz + zSpan, limestoneXZ, 'ashlar');
    // Turf & moss coping cushions on aged arch crown
    if (hash2(x, capY, 139) > 0.44) {
      for (let z = cz - zSpan + 1; z <= cz + zSpan - 1; z += 1) {
        if (hash3(x, capY, z, 149) > 0.52) {
          setSafe(x, capY + 2, z, mossColor(x, capY + 2, z), 'foliage');
        }
      }
    }
  }

  // Grand Keystone Polity Crest (front +Z and rear -Z) + stepped crown finial reaching y = 100 (5.0m!)
  for (const dirZ of [1, -1]) {
    const kz = cz + dirZ * (archHalfD + 2);
    // Tapered heraldic keystone block
    for (let y = 78; y <= 95; y += 1) {
      const t = (y - 78) / 17;
      const hw = Math.round(5 + t * 2.5);
      for (let x = cx - hw; x <= cx + hw; x += 1) {
        setSafe(x, y, kz - dirZ, 0xd4cab5, 'ashlar');
        setSafe(x, y, kz, t > 0.85 || Math.abs(x - cx) === hw ? 0xdbd2be : 0xc4b8a0, 'ashlar');
      }
    }
    // Recessed dark slate crest shield
    for (let y = 81; y <= 92; y += 1) {
      const t = (y - 81) / 11;
      const hw = Math.round(t < 0.35 ? 2 + t * 6 : 4);
      for (let x = cx - hw; x <= cx + hw; x += 1) {
        setSafe(x, y, kz + dirZ, slateTablet(x, y, kz), 'stone');
      }
    }
    // Raised Morningstar sunburst brass emblem inside shield
    for (let r = -2; r <= 2; r += 1) {
      setSafe(cx + r, 87, kz + dirZ * 2, crestBrass(cx + r, 87, kz), 'brass');
      setSafe(cx, 87 + r, kz + dirZ * 2, crestBrass(cx, 87 + r, kz), 'brass');
    }
    for (const [ox, oy] of [[-2, 2], [2, 2], [-2, -2], [2, -2], [-3, 0], [3, 0], [0, 3]]) {
      setSafe(cx + ox, 87 + oy, kz + dirZ * 2, crestBrass(cx + ox, 87 + oy, kz), 'brass');
    }
    setSafe(cx, 87, kz + dirZ * 2, 0xffe084, 'emissive_rune');
  }
  // Stepped carved apex finial pedestal crowning y = 93..100 (5.00m total height!)
  g.box(cx - 8, 93, cz - 7, cx + 8, 95, cz + 7, limestoneXZ, 'ashlar');
  g.box(cx - 5, 96, cz - 5, cx + 5, 97, cz + 5, plinthStoneXY, 'ashlar');
  g.box(cx - 2, 98, cz - 2, cx + 2, 99, cz + 2, crestBrass, 'brass');
  g.box(cx - 1, 100, cz - 1, cx + 1, 100, cz + 1, 0xd8b25c, 'brass');

  // -------------------------------------------------------------------------
  // 4. Hanging Weathered Bronze Trail-Bell on Scrolled Iron Outer Bracket (-X)
  // -------------------------------------------------------------------------
  const bellWallX = cx - pierOffsetX - pierHalfW; // cx - 34 = 28
  const bellX = bellWallX - 14; // cx - 48 = 14 (breaks outer silhouette boldly!)
  const bracketTopY = 55;
  // Iron wall mounting plate bolted into pier shoulder
  g.box(bellWallX - 1, 38, cz - 2, bellWallX + 1, 58, cz + 2, ironDark, 'iron');
  // Upper horizontal forged cantilever arm
  drawBeam(g, [bellWallX, bracketTopY, cz], [bellX - 3, bracketTopY, cz], 1.1, 0.9, ironDark, 'iron');
  // Ornate curved diagonal scroll brace underneath
  drawBeam(g, [bellWallX, 41, cz], [bellX + 3, bracketTopY - 1, cz], 0.95, 0.8, ironDark, 'iron', { bendY: 4.0 });
  // Small curled finial tip at outer arm end
  setSafe(bellX - 4, bracketTopY + 1, cz, ironDark(bellX - 4, bracketTopY, cz), 'iron');
  setSafe(bellX - 4, bracketTopY + 2, cz, ironDark(bellX - 4, bracketTopY, cz), 'iron');
  // Brass ring collar & 6-connected chain drop down to bell crown
  drawCap(g, bellX, bracketTopY - 1, cz, 1.3, ironDark, 'iron');
  drawChain(g, [bellX, bracketTopY - 1, cz], [bellX, 47, cz], 0, ironDark, 'iron');
  // Crown loop
  drawCap(g, bellX, 46, cz, 1.8, bronzeFresh, 'brass');

  // Flared weathered bronze/verdigris bell skirt (y = 33..45)
  const bellTopY = 45;
  const bellBotY = 33;
  for (let y = bellBotY; y <= bellTopY; y += 1) {
    const t = (bellTopY - y) / (bellTopY - bellBotY); // 0 top, 1 rim
    const outerBR = 2.6 + Math.pow(t, 1.55) * 4.4;
    const innerBR = Math.max(0, outerBR - 1.55);
    const ir = Math.ceil(outerBR + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > outerBR + 0.1) continue;
        if (t > 0.25 && d < innerBR) continue; // genuine hollow bell mouth!
        const isPatinaBand = (t > 0.12 && t < 0.34) || (t > 0.72 && hash3(bellX + dx, y, cz + dz, 211) > 0.38);
        const col = isPatinaBand ? bronzeVerdigris(bellX + dx, y, cz + dz) : bronzeFresh(bellX + dx, y, cz + dz);
        setSafe(bellX + dx, y, cz + dz, col, 'brass');
      }
    }
  }
  // Raised decorative bronze rim bead at bell mouth
  for (let s = 0; s < 32; s += 1) {
    const a = (s / 32) * Math.PI * 2;
    setSafe(bellX + Math.cos(a) * 7.2, bellBotY, cz + Math.sin(a) * 7.2, 0xb8964e, 'brass');
  }
  // Hanging iron clapper welded strictly down center shaft from bell crown
  drawBeam(g, [bellX, bellTopY - 1, cz], [bellX, bellBotY - 2, cz], 0.7, 0.7, ironDark, 'iron');
  g.ellipsoid(bellX, bellBotY - 2, cz, 1.4, 1.5, 1.4, ironDark, 'iron');
  // Braided hemp pull-cord looped cleanly from clapper to wall tie-ring (6-connected!)
  drawBeam(g, [bellX + 1, bellBotY - 2, cz], [bellWallX - 1, 24, cz + 2], 0.5, 0.5, cordTan, 'fabric', { bendY: -6.0 });
  drawCap(g, bellWallX - 1, 24, cz + 2, 1.2, ironDark, 'iron');

  // -------------------------------------------------------------------------
  // 5. Carved Stone Traveler Bench, Folded Cloak & Leaning Pilgrim Staff (+X)
  // -------------------------------------------------------------------------
  const benchX0 = cx + 37;
  const benchX1 = cx + 52;
  const benchZ0 = cz - 4;
  const benchZ1 = cz + 5;
  // Twin carved stepped bench leg supports anchored firmly at y = 0..8
  for (const lx of [benchX0 + 2, benchX1 - 2]) {
    g.box(lx - 1, 0, benchZ0 + 1, lx + 1, 2, benchZ1 - 1, plinthStoneZY, 'stone');
    g.box(lx - 1, 3, benchZ0 + 2, lx + 1, 7, benchZ1 - 2, limestoneZY, 'ashlar');
    // Subtle front/back carved foot pads
    g.box(lx - 1, 0, benchZ0, lx + 1, 1, benchZ0 + 1, plinthStoneXY, 'stone');
    g.box(lx - 1, 0, benchZ1 - 1, lx + 1, 1, benchZ1, plinthStoneXY, 'stone');
  }
  // Smooth worn ashlar bench slab with beveled overhang (y = 8..10)
  g.box(benchX0, 8, benchZ0, benchX1, 9, benchZ1, limestoneXZ, 'ashlar');
  g.box(benchX0 + 1, 10, benchZ0 + 1, benchX1 - 1, 10, benchZ1 - 1, (x, y, z) => shadeHex(limestoneXZ(x, y, z), 1.05), 'ashlar');
  // Folded cerulean traveler's cloak resting neatly on inner half of bench
  g.box(benchX0 + 1, 11, benchZ0 + 2, benchX0 + 7, 13, benchZ1 - 2, (x, y, z) => (
    z === benchZ0 + 2 || z === benchZ1 - 2 ? cloakGold(x, y, z) : cloakBlue(x, y, z)
  ), 'fabric');
  g.box(benchX0 + 2, 11, benchZ1 - 1, benchX0 + 6, 12, benchZ1, cloakBlue, 'fabric'); // slight drape lip
  // Grounded strap edge along bench face
  for (let y = 7; y <= 10; y += 1) {
    setSafe(benchX0 + 4, y, benchZ1 + 1, cloakGold(benchX0 + 4, y, benchZ1 + 1), 'fabric');
  }
  // Carved wooden pilgrim walking staff leaning snugly from ground y=0 onto right pier flank
  drawBeam(g, [cx + 39, 0, cz + 11], [cx + 35, 36, cz + 9], 0.65, 0.6, staffWood, 'timber');
  // Curved shepherd crook top
  drawBeam(g, [cx + 35, 36, cz + 9], [cx + 37, 39, cz + 10], 0.6, 0.55, staffWood, 'timber', { bendY: 1.5 });
  // Small glowing charm bead tied below crook
  setSafe(cx + 36, 35, cz + 10, cordTan(cx + 36, 35, cz + 10), 'fabric');
  setSafe(cx + 36, 34, cz + 10, 0x70e6d2, 'emissive_rune');

  // -------------------------------------------------------------------------
  // 6. Climbing Ivy Vines, Cascading Leaf Drapes & Wildflower Meadow Tufts
  // -------------------------------------------------------------------------
  const vinePaths = [
    [[lpX - 4, 0, cz + 11], [lpX - 3, 28, cz + 11], [lpX + 1, 56, cz + 11], [cx - 10, 86, cz + 10], [cx + 12, 90, cz + 9]],
    [[lpX - 5, 0, cz - 11], [lpX - 2, 32, cz - 11], [cx - 22, 68, cz - 10], [cx + 4, 91, cz - 10]],
    [[rpX + 4, 0, cz - 11], [rpX + 2, 38, cz - 11], [cx + 24, 72, cz - 10], [cx + 10, 91, cz - 10]],
    [[lpX + 6, 0, cz + 8], [lpX + 6, 34, cz + 7], [cx - 18, 66, cz + 9]],
  ];
  for (let vi = 0; vi < vinePaths.length; vi += 1) {
    const pts = vinePaths[vi];
    for (let i = 0; i < pts.length - 1; i += 1) {
      drawBeam(g, pts[i], pts[i + 1], 0.85, 0.65, vineWood, 'timber', { knotAmp: 1.2, seed: vi * 7 + i });
    }
    // Lush foliage leaf clusters hugging along the vine spine
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      for (let s = 0; s <= 10; s += 1) {
        const t = s / 10;
        const lx = Math.round(a[0] + (b[0] - a[0]) * t);
        const ly = Math.round(a[1] + (b[1] - a[1]) * t);
        const lz = Math.round(a[2] + (b[2] - a[2]) * t);
        if (hash2(lx + ly, lz, 251 + vi) < 0.25) continue;
        g.ellipsoid(lx, ly, lz, 2.2, 2.0, 2.0, ivyColor, 'foliage');
        // Cascading hanging ivy tendrils draping down arch flanks
        if (ly > 52 && hash2(lx, lz, 277 + vi) > 0.50) {
          const dropLen = 5 + Math.floor(hash2(lx, ly, 293 + vi) * 12);
          for (let dy = 0; dy <= dropLen; dy += 1) {
            if (ly - dy < 12) break;
            setSafe(lx, ly - dy, lz, ivyColor(lx, ly - dy, lz), 'foliage');
            if (dy % 2 === 0 && g.inBounds(lx + 1, ly - dy, lz)) {
              setSafe(lx + 1, ly - dy, lz, ivyColor(lx + 1, ly - dy, lz), 'foliage');
            }
          }
        }
      }
    }
  }

  // Lush meadow turf & wildflower clusters nestled along pier plinth corners
  const flowerSpots = [
    [lpX - 10, cz + 12], [lpX - 11, cz + 4], [lpX - 9, cz - 14], [lpX + 8, cz - 15],
    [rpX + 10, cz + 13], [rpX + 14, cz + 9], [rpX + 12, cz - 12], [cx + 22, cz - 16],
    [cx - 22, cz + 16], [cx + 38, cz - 11],
  ];
  for (let i = 0; i < flowerSpots.length; i += 1) {
    const [fx, fz] = flowerSpots[i];
    g.ellipsoid(fx, 1, fz, 3.2, 2.4, 3.0, mossColor, 'foliage');
    const fc = wildflowerColor(fx, fz);
    for (let k = 0; k < 3; k += 1) {
      const ox = Math.round((hash2(i, k, 307) - 0.5) * 4);
      const oz = Math.round((hash2(i, k, 311) - 0.5) * 4);
      setSafe(fx + ox, 3, fz + oz, fc, 'foliage');
      setSafe(fx + ox, 2, fz + oz, mossColor(fx + ox, 2, fz + oz), 'foliage');
    }
  }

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
