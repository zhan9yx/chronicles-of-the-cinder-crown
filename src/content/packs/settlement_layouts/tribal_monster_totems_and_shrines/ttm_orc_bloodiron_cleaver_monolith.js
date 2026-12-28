/**
 * @file src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines/ttm_orc_bloodiron_cleaver_monolith.js
 * Orc Bloodiron Cleaver Monolith (`terracotta_canyon` / `red_mesa`, orc war-camp centerpiece).
 *
 * Sculpted at VS = 0.05m (4.00m wide x 5.60m tall x 3.80m deep):
 * - Stratified terracotta mesa sandstone mound drifted with amber sand & spiked timber stakes
 * - Cairn of 6 rusted leaning orc war-shields (round & kite iron/timber shields with brass bosses)
 * - Massive fractured faceted basalt monolith leaning boldly forward with recessed even 2x2
 *   glowing orange-ember war-runes (`emissive_rune`) & 3 spiked forged-iron clamping bands
 * - Monumental crossed notched forged-iron cleaver war-blades crowning the apex (5.60m tall!)
 * - Shoulder trophy bar draping thick dark-hide leather fringes (`fur`), crimson war-rags
 *   (`fabric`) & two bleached horned beast skulls (`plaster`) on sturdy 2-vox iron chains
 * - Front heavy iron tripod forge-coal brazier basin glowing with even 2x2 smoldering coals
 *   (`emissive_rune`, strictly ZERO static `magma`!)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  drawTaperedCylinder,
  drawTribalSkull,
  finalizeTotemHandle,
  hash2,
  lerpColorHex,
  pinGroundAnchorsEven,
  shadeColorHex,
  stampEvenEmissiveBlock,
} from './totem_helpers.js';

export const entryId = 'ttm_orc_bloodiron_cleaver_monolith';
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'marches_ironthorn';
export const FACTION = 'orc';
export const LAIR_TIER = 'T3_stronghold';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'iron',
  'forged_metal',
  'brass',
  'timber',
  'fur',
  'fabric',
  'plaster',
  'emissive_rune',
]);

function drawLeaningShield(g, bx, bz, yaw, radius, rustIronFn, timberFn, brassFn) {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  // Leaning slightly inward toward monolith center (tilt 0.28 rad back)
  for (let lv = 0; lv <= radius * 2.1; lv += 1) {
    const tv = (lv - radius) / radius;
    const hw = Math.sqrt(Math.max(0, 1 - tv * tv * 0.92)) * radius;
    for (let lu = -Math.ceil(hw); lu <= Math.ceil(hw); lu += 1) {
      const distNorm = Math.hypot(lu / radius, tv);
      if (distNorm > 1.02) continue;
      const isRim = distNorm > 0.78;
      const isBoss = distNorm < 0.28;
      const isCross = Math.abs(lu) <= 1 || Math.abs(Math.round(lv - radius)) <= 1;
      const stripe = Math.abs(lu + lv * 0.45 - radius * 0.5) < 2.2;
      for (let lt = 0; lt <= 2; lt += 1) {
        const backOffset = lt - lv * 0.24;
        const wx = Math.round(bx + lu * cos - backOffset * sin);
        const wy = Math.round(2 + lv);
        const wz = Math.round(bz + lu * sin + backOffset * cos);
        const col = isBoss
          ? brassFn(wx, wy, wz)
          : (isRim || isCross)
            ? rustIronFn(wx, wy, wz)
            : stripe ? 0x8f221c : timberFn(wx, wy, wz);
        const mat = isBoss ? 'brass' : (isRim || isCross) ? 'iron' : stripe ? 'fabric' : 'timber';
        if (g.inBounds(wx, wy, wz)) g.set(wx, wy, wz, col, mat);
        // 6-connect diagonal rotation step down into wy-1
        if (g.inBounds(wx, wy - 1, wz) && lv > 0) g.set(wx, wy - 1, wz, col, mat);
      }
    }
  }
  // Grounded stone wedge behind shield base so it sits solidly at y = 0..2
  g.box(Math.round(bx) - 2, 0, Math.round(bz) - 2, Math.round(bx) + 2, 2, Math.round(bz) + 2, rustIronFn, 'iron');
}

function drawCleaverBlade(g, cx, cy, cz, signX, steelFn, ironFn, leatherFn, brassFn) {
  // Dramatic X-crossed orcish hooked war-cleavers driven straight through monolith crown!
  // Steep diagonal angle keeps long wrapped hilts below the monolith shoulders & wide
  // notched butcher tips unmistakably weapon-shaped (never bunny-ear symmetric!).
  const dirX = signX * 0.78;
  const dirY = 0.62;
  // Normal pointing roughly upward/outward on top side of blade (heavy spine up, sharp belly down)
  const px = -dirY * signX;
  const py = Math.abs(dirX);

  const length = 46;
  for (let s = -22; s <= length; s += 1) {
    const t = clamp(s / length, 0, 1);
    const isHilt = s < -2;
    const isGuard = s >= -2 && s <= 2;
    // Narrow near guard, flaring asymmetrically into heavy butcher cleaver belly near tip!
    const wSpine = isHilt ? 1.8 : isGuard ? 6.8 : 2.6 + t * 2.2;
    const wEdge = isHilt ? -1.8 : isGuard ? -6.8 : -(2.8 + Math.pow(t, 0.85) * 8.4);
    const spineX = cx + dirX * s;
    const spineY = cy + dirY * s;

    // Brutal triangular orcish saw-notches along lower cutting belly
    const notch = s > 9 && s < 39 && (Math.abs((s % 12) - 6) < 2.2);
    for (let w = Math.round(wEdge); w <= Math.round(wSpine); w += 1) {
      if (!isHilt && !isGuard && notch && w < wEdge + 2.8) continue;
      // Sharp clipped cleaver nose bevel!
      if (s > 40 && w < wEdge + (s - 40) * 1.4) continue;
      if (s > 42 && w > wSpine - (s - 42) * 0.9) continue;
      for (let dz = -1; dz <= 1; dz += 1) {
        const isThickCenter = Math.abs(w) <= 2 || isGuard || isHilt;
        if (!isThickCenter && dz !== 0) continue;
        const wx = Math.round(spineX + px * w);
        const wy = Math.round(spineY + py * w);
        const wz = Math.round(cz + dz + (signX > 0 ? 2 : -2));
        if (!g.inBounds(wx, wy, wz)) continue;
        let col;
        let mat;
        if (isHilt) {
          const isPommel = s <= -18;
          col = isPommel ? brassFn(wx, wy, wz) : leatherFn(wx, wy, wz);
          mat = isPommel ? 'brass' : 'fur';
        } else if (isGuard) {
          col = Math.abs(w) > 4 ? brassFn(wx, wy, wz) : ironFn(wx, wy, wz);
          mat = Math.abs(w) > 4 ? 'brass' : 'iron';
        } else if (w <= wEdge + 2.2) {
          // Bright honed steel cutting edge
          col = shadeColorHex(steelFn(wx, wy, wz), 1.24);
          mat = 'forged_metal';
        } else if (w >= wSpine - 1.6) {
          // Heavy forged iron cleaver spine
          col = ironFn(wx, wy, wz);
          mat = 'iron';
        } else {
          // Blood-stained forged iron fuller channel
          const fuller = Math.abs(w + 1.2) < 1.2 && s > 6 && s < 33;
          col = fuller ? 0x6b1a16 : steelFn(wx, wy, wz);
          mat = 'forged_metal';
        }
        g.set(wx, wy, wz, col, mat);
        if (s > -22 && s < length && g.inBounds(wx, wy - 1, wz)) g.set(wx, wy - 1, wz, col, mat);
        if (isGuard && g.inBounds(wx - signX, wy, wz)) g.set(wx - signX, wy, wz, col, mat);
      }
    }
  }
}

function buildGrid() {
  const dimX = 88;
  const dimY = 120;
  const dimZ = 84;
  const cx = 44;
  const cz = 42;
  // Exact even bounds: [4..83] (80 vox = 4.00m) x [0..111] (112 vox = 5.60m) x [4..79] (76 vox = 3.80m)
  const minX = 4;
  const maxX = 83;
  const minZ = 4;
  const maxZ = 79;
  const maxY = 111;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const redMesa = (x, y, z) => {
    const warp = Math.sin(x * 0.09 + z * 0.08) * 1.8;
    const band = Math.floor((y + warp) / 4) % 5;
    const colors = [0x8c3c28, 0xb25a38, 0xc97648, 0x99422b, 0x763022];
    const n = (hash2(x >> 1, z >> 1, 401 + band) - 0.5) * 0.08;
    return shadeColorHex(colors[band], 1 + n);
  };
  const basaltStone = paint('ashlar', 0x35373d, { variance: 0.14, courseH: 6, blockW: 10, blockD: 10, mortar: true });
  const basaltDark = (x, y, z) => {
    const facet = Math.floor((x * 0.4 + z * 0.35 + y * 0.1) / 3) % 3;
    const base = facet === 0 ? 0x26282e : facet === 1 ? 0x33363e : 0x3f434c;
    const soot = clamp(1 - Math.abs(y - 24) / 28, 0, 0.22);
    return lerpColorHex(base, 0x1e1918, soot);
  };
  const canyonSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.28 + z * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0xc88952, 0xe0b277, ripple);
  };
  const rustedIron = (x, y, z) => {
    const rust = hash2(x >> 1, (y >> 1) + z * 3, 409);
    const base = paint('metal', 0x3b3d42, { variance: 0.1 })(x, y, z);
    return rust > 0.68 ? lerpColorHex(base, 0x7d3b20, 0.62) : base;
  };
  const forgedSteel = paint('metal', 0x89929c, { variance: 0.1 });
  const tarnishedBrass = paint('metal', 0xb38236, { variance: 0.11 });
  const charredTimber = paint('timber', 0x453022, { variance: 0.1 });
  const darkHide = paint('fur', 0x4b3123, { variance: 0.12 });
  const warCrimson = (x, y, z) => (y % 6 === 0 ? 0x282120 : 0x8f1d1d);
  const boneIvory = paint('plaster', 0xd6cab0, { variance: 0.09 });
  const forgeCoalGlow = (x, y, z) => {
    const heat = Math.sin(x * 0.5 + y * 0.45 + z * 0.42) * 0.5 + 0.5;
    if (heat > 0.72) return 0xffd24c;
    if (heat > 0.36) return 0xff6f1c;
    return 0xc92c12;
  };

  // ---------------------------------------------------------------------------
  // 1. Stratified Terracotta Mesa Pedestal & Drifted Canyon Sand (y = 0..15)
  // ---------------------------------------------------------------------------
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 38, dz / 36);
      const lobe = Math.cos(Math.atan2(dz, dx) * 6.0 + 0.2) * 0.06;
      if (nd > 1.0 + lobe) continue;
      const h = Math.max(
        1,
        Math.round(12.5 * Math.pow(clamp(1 - nd * 0.85, 0, 1), 1.25) + Math.sin(dx * 0.15) * Math.cos(dz * 0.17) * 1.4)
      );
      for (let y = 0; y <= h; y += 1) {
        if (y === h && nd > 0.48 && Math.sin(dx * 0.18 + dz * 0.14) > 0.1) {
          g.set(x, y, z, canyonSand(x, y, z), 'sand');
        } else if (nd < 0.38 && y >= h - 2) {
          g.set(x, y, z, basaltStone(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, redMesa(x, y, z), 'stone');
        }
      }
    }
  }
  pinGroundAnchorsEven(g, minX, maxX, minZ, maxZ, cx, cz, redMesa, 'stone');

  // Outward-tilted defensive orc timber palisade stakes around flanks/rear
  for (let k = 0; k < 6; k += 1) {
    const ang = -Math.PI * 0.15 - (k / 5) * Math.PI * 0.7; // Rear semi-arc
    const sx = cx + Math.cos(ang) * 23;
    const sz = cz + Math.sin(ang) * 21;
    const tx = cx + Math.cos(ang) * 33;
    const tz = cz + Math.sin(ang) * 31;
    drawLine6(g, sx, 0, sz, tx, 28 + (k % 2) * 4, tz, charredTimber, 'timber', 1.75);
    g.box(Math.round(tx) - 1, 27 + (k % 2) * 4, Math.round(tz) - 1, Math.round(tx) + 1, 30 + (k % 2) * 4, Math.round(tz) + 1, rustedIron, 'iron');
  }

  // Cairn of 6 leaning rusted shields jammed around the monolith pedestal
  const shields = [
    [cx - 21, cz + 14, 0.55, 7.2],
    [cx + 21, cz + 14, -0.55, 7.2],
    [cx - 26, cz - 2, 1.35, 6.8],
    [cx + 26, cz - 2, -1.35, 6.8],
    [cx - 17, cz - 18, 2.45, 7.0],
    [cx + 17, cz - 18, -2.45, 7.0],
  ];
  for (const [sx, sz, yaw, sr] of shields) {
    drawLeaningShield(g, sx, sz, yaw, sr, rustedIron, charredTimber, tarnishedBrass);
  }

  // ---------------------------------------------------------------------------
  // 2. Massive Spiked Iron-Banded Basalt War-Monolith (y = 8..88)
  // ---------------------------------------------------------------------------
  for (let y = 8; y <= 88; y += 1) {
    const t = (y - 8) / 80;
    // Dramatic aggressive slight forward lean (+Z) and flared shoulders
    const shiftZ = Math.round(Math.sin(t * Math.PI * 0.7) * 3.5);
    const halfX = 14.5 - t * 3.8 + Math.sin(t * Math.PI * 2.0) * 1.6;
    const halfZ = 10.5 - t * 2.5 + Math.cos(t * Math.PI * 1.8) * 1.0;
    const ri = Math.ceil(Math.max(halfX, halfZ) + 2);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        // Chamfered hexagonal/octagonal war-monolith cross-section
        const adx = Math.abs(dx) / Math.max(1, halfX);
        const adz = Math.abs(dz) / Math.max(1, halfZ);
        if (adx > 1 || adz > 1 || adx + adz > 1.48) continue;
        // Jagged chipped peak bevels
        if (y > 82 && adx > 0.65 - (y - 82) * 0.08) continue;
        const wx = Math.round(cx + dx);
        const wz = Math.round(cz + shiftZ + dz);
        const isEdge = adx > 0.85 || adz > 0.85;
        g.set(wx, y, wz, isEdge ? basaltStone(wx, y, wz) : basaltDark(wx, y, wz), isEdge ? 'ashlar' : 'stone');
      }
    }
  }

  // Fierce angular orcish tusk-chevron war-sigil (NO cross!) on BOTH front (+Z) & rear (-Z) faces
  for (const [z0, z1] of [[cz + 10, cz + 13], [cz - 9, cz - 6]]) {
    // Twin jagged tusk horns curving upward from central ember jaw!
    stampEvenEmissiveBlock(g, cx - 2, 42, z0, cx + 1, 45, z1, forgeCoalGlow);
    stampEvenEmissiveBlock(g, cx - 6, 46, z0, cx - 3, 51, z1, forgeCoalGlow);
    stampEvenEmissiveBlock(g, cx + 2, 46, z0, cx + 5, 51, z1, forgeCoalGlow);
    stampEvenEmissiveBlock(g, cx - 8, 52, z0, cx - 5, 59, z1, forgeCoalGlow);
    stampEvenEmissiveBlock(g, cx + 4, 52, z0, cx + 7, 59, z1, forgeCoalGlow);
    // Glowing diamond war-eye floating between the tusk chevrons!
    stampEvenEmissiveBlock(g, cx - 2, 54, z0, cx + 1, 57, z1, forgeCoalGlow);
  }

  // Three heavy spiked iron clamping bands locking the basalt monolith
  for (const bandY of [28, 48, 70]) {
    const t = (bandY - 8) / 80;
    const shiftZ = Math.round(Math.sin(t * Math.PI * 0.7) * 3.5);
    const halfX = Math.round(14.5 - t * 3.8 + Math.sin(t * Math.PI * 2.0) * 1.6) + 1;
    const halfZ = Math.round(10.5 - t * 2.5 + Math.cos(t * Math.PI * 1.8) * 1.0) + 1;
    for (let y = bandY; y <= bandY + 3; y += 1) {
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        for (let dx = -halfX; dx <= halfX; dx += 1) {
          const onRim = Math.abs(dx) >= halfX - 2 || Math.abs(dz) >= halfZ - 2;
          if (!onRim) continue;
          const adx = Math.abs(dx) / halfX;
          const adz = Math.abs(dz) / halfZ;
          if (adx + adz > 1.56) continue;
          g.set(cx + dx, y, cz + shiftZ + dz, rustedIron(cx + dx, y, cz + shiftZ + dz), 'iron');
        }
      }
    }
    // Corner hammered brass rivets & fierce outward 2-vox forged iron spikes anchored deep into stone!
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const ax = cx + sx * (halfX - 5);
        const az = cz + shiftZ + sz * (halfZ - 4);
        const tx = cx + sx * (halfX + 4);
        const tz = cz + shiftZ + sz * (halfZ + 3);
        drawLine6(g, ax, bandY + 1.5, az, tx, bandY + 3, tz, rustedIron, 'iron', 1.2);
        const rx = cx + sx * (halfX - 4);
        const rz = cz + shiftZ + sz * (halfZ - 3);
        g.box(rx, bandY + 1, rz, rx + sx, bandY + 2, rz + sz, tarnishedBrass, 'brass');
      }
    }
    // Lateral blade-spikes sticking boldly off -X/+X silhouette
    for (const sx of [-1, 1]) {
      drawLine6(g, cx + sx * (halfX - 2), bandY + 1.5, cz + shiftZ, cx + sx * (halfX + 6), bandY + 2.5, cz + shiftZ, forgedSteel, 'forged_metal', 1.15);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Crowned Crossed Forged-Iron War-Blades (apex y = 111 -> 5.60m!)
  // ---------------------------------------------------------------------------
  // Solid iron mounting boss cradle capping monolith top
  g.ellipsoid(cx, 84, cz + 2, 10.0, 6.8, 8.5, rustedIron, 'iron');
  drawCleaverBlade(g, cx, 83, cz + 2, -1, forgedSteel, rustedIron, darkHide, tarnishedBrass);
  drawCleaverBlade(g, cx, 83, cz + 2, 1, forgedSteel, rustedIron, darkHide, tarnishedBrass);
  // Central brass war-shield medallion locking the X-crossed cleavers together
  g.ellipsoid(cx, 86, cz + 7, 5.2, 5.2, 2.2, tarnishedBrass, 'brass');
  g.ellipsoid(cx, 86, cz + 8.5, 2.4, 2.4, 1.3, rustedIron, 'iron');

  // ---------------------------------------------------------------------------
  // 4. Shoulder Trophy Bar, Leather Fringes, Crimson War-Rags & Horned Skulls
  // ---------------------------------------------------------------------------
  drawBeam6(g, cx - 29, 64, cz + 2, cx + 29, 64, cz + 4, rustedIron, 'iron', 1, 2, 2);
  // Thick hanging leather trophy fringes (`fur`, 2 vox thick, grounded into shoulder bar!)
  for (const fxOff of [-27, -22, -17, 17, 22, 27]) {
    const len = 10 + (Math.abs(fxOff) % 7);
    g.box(cx + fxOff - 1, 64 - len, cz + 2, cx + fxOff + 1, 65, cz + 4, darkHide, 'fur');
    g.box(cx + fxOff - 1, 64 - len - 2, cz + 2, cx + fxOff, 64 - len - 1, cz + 3, tarnishedBrass, 'brass');
  }
  // Heavy downward-draped tattered crimson war-banners flanking monolith shoulders (2 vox thick!)
  for (const s of [-1, 1]) {
    const bx0 = cx + s * 28;
    for (let y = 39; y <= 63; y += 1) {
      const swayZ = Math.round(Math.sin((63 - y) * 0.18) * 1.4);
      const cut = y < 46 && Math.abs(y % 5) === 0 ? 1 : 0;
      const wHalf = y < 46 ? 3 - Math.floor((46 - y) * 0.3) : 3;
      for (let ox = -wHalf + cut; ox <= wHalf - cut; ox += 1) {
        const px = bx0 + ox;
        const pz = cz + 3 + swayZ;
        if (g.inBounds(px, y, pz)) g.set(px, y, pz, warCrimson(px, y, pz), 'fabric');
        if (g.inBounds(px, y, pz + 1)) g.set(px, y, pz + 1, warCrimson(px, y, pz + 1), 'fabric');
      }
    }
    // Iron crossbar tie clamping banner straight onto main shoulder bar
    g.box(bx0 - 3, 62, cz + 2, bx0 + 3, 64, cz + 4, rustedIron, 'iron');
  }
  // Two bleached horned beast skulls flanking the upper monolith shoulders
  for (const s of [-1, 1]) {
    g.box(cx + s * 22 - 1, 64, cz + 2, cx + s * 22 + 1, 68, cz + 4, rustedIron, 'iron');
    drawTribalSkull(g, cx + s * 22, 68, cz + 4, s * 0.25, 0.95, 1.35, boneIvory, 0x221b18, {
      hornCol: boneIvory,
      hornMat: 'plaster',
      hornSweep: 1.2,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Front Smoldering Forge-Coal Brazier Basin (ZERO static `magma`!)
  // ---------------------------------------------------------------------------
  const bx = cx;
  const bz = cz + 23;
  // Heavy riveted cast-iron tripod hearth anchored deep into stepped terracotta apron
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.5;
    drawLine6(g, bx + Math.cos(a) * 8.0, 0, bz + Math.sin(a) * 7.5, bx + Math.cos(a) * 5.0, 17, bz + Math.sin(a) * 5.0, rustedIron, 'iron', 1.6);
  }
  drawTaperedCylinder(g, bx, 14, bz, 20, 6.2, 9.6, rustedIron, 'iron');
  drawTaperedCylinder(g, bx, 20, bz, 23, 9.8, 10.2, tarnishedBrass, 'brass', { hollowThickness: 2.0 });
  g.clearBox(bx - 6, 20, bz - 6, bx + 6, 24, bz + 6);
  // Dark forge coal bed base ringed by glowing orange-gold smoldering coal embers (`emissive_rune`!)
  g.ellipsoid(bx, 20, bz, 7.2, 2.5, 7.2, basaltDark, 'stone');
  stampEvenEmissiveBlock(g, bx - 4, 20, bz - 4, bx + 5, 23, bz + 5, forgeCoalGlow);
  stampEvenEmissiveBlock(g, bx - 2, 24, bz - 2, bx + 3, 27, bz + 3, forgeCoalGlow);
  stampEvenEmissiveBlock(g, bx - 2, 28, bz - 1, bx + 1, 29, bz + 1, forgeCoalGlow);
  // Connecting iron bridge bar anchoring brazier cleanly into monolith plinth
  drawBeam6(g, cx - 2, 16, cz + 10, bx + 1, 16, bz - 6, rustedIron, 'iron', 1, 2, 1);

  // Strict clip to even bounding box [4..83] x [0..111] x [4..79]
  g.clearBox(0, maxY + 1, 0, dimX - 1, dimY - 1, dimZ - 1);
  if (minX > 0) g.clearBox(0, 0, 0, minX - 1, dimY - 1, dimZ - 1);
  if (maxX < dimX - 1) g.clearBox(maxX + 1, 0, 0, dimX - 1, dimY - 1, dimZ - 1);
  if (minZ > 0) g.clearBox(0, 0, 0, dimX - 1, dimY - 1, minZ - 1);
  if (maxZ < dimZ - 1) g.clearBox(0, 0, maxZ + 1, dimX - 1, dimY - 1, dimZ - 1);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_apron_hearth`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 0.9,
      maxZ: 1.8,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_shield_cairn_ledge`,
      minX: -1.55,
      maxX: 1.55,
      minZ: -1.0,
      maxZ: 0.75,
      topY: 0.65,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  return finalizeTotemHandle(entryId, buildGrid(), ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    faction: FACTION,
    lairTier: LAIR_TIER,
    surfaceSpans: SURFACE_SPANS,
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
  name: '兽人血铁巨刃玄武岩图腾',
  nameEn: 'Orc Bloodiron Cleaver Monolith',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  faction: FACTION,
  lairTier: LAIR_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
