/**
 * @file src/content/packs/buildings_civic/arcane_towers_and_observatories/arc_emeraldbough_leyline_standing_nexus.js
 * Emerald Bough Leyline Standing Nexus (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (5.40m W x 6.40m H x 5.40m D -> 108 x 128 x 108 vox):
 * - Mossy forest loam glade apron with lush fern tufts & circular carved granite leyline dais
 * - Celadon-glazed concentric leyline rune ring inlaid flush in the sanctuary floor
 * - Four monumental mossy carved granite standing-stone megaliths with glowing emerald leyline grooves
 * - Twin intertwined pale-birch living archways braiding over the nexus with hanging emerald dew lanterns
 * - Luminous faceted emerald-cyan `emissive_rune` crystal monolith spire anchored cleanly by 6 thick
 *   2-vox-minimum rooted silver-vines (`rawPruned === 0` at LOD0 & LOD1!)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawCrystalSpire,
  drawFernTuft,
  drawLine6,
  finishArcaneHandle,
  hash2,
  hexNorm,
  pinFootprintBounds,
} from './arcane_helpers.js';

export const entryId = 'arc_emeraldbough_leyline_standing_nexus';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 voxels clear archway span on +Z / -Z

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'foliage',
  'soil',
  'brass',
  'glaze',
  'glass',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 116;
  const dimY = 136;
  const dimZ = 116;
  const cx = 58;
  const cz = 58;

  // Target occupied bounds: 108 x 128 x 108 voxels = 5.40m W x 6.40m H x 5.40m D
  const xMin = 4;
  const xMax = 111;
  const zMin = 4;
  const zMax = 111;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const mossGranite = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x7c827b,
      plane: 'xy',
      courseH: 7,
      blockW: 11,
      mortarHex: 0x454b43,
      variation: 0.08,
      seed: 401,
    });
    const mWave = Math.sin(x * 0.14 + z * 0.16) + Math.cos(y * 0.18 - x * 0.12);
    return (mWave > 0.65 || (y < 24 && mWave > 0.05)) ? lerpColorHex(base, 0x3e6b34, 0.44) : base;
  };
  const paleStoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb5bdb0,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x676f63,
    variation: 0.06,
    seed: 409,
  });
  const paleBirch = (x, y, z) => {
    const lenticel = (y % 8 === 0) && hash2(Math.floor(x / 3), Math.floor(y / 2) + z, 419) > 0.58;
    if (lenticel) return 0x625a4e;
    const gWave = Math.sin(x * 0.3 + z * 0.3 + y * 0.08) * 0.5 + 0.5;
    return lerpColorHex(0xc8c0ae, 0xe8e2d5, gWave * 0.72 + 0.2);
  };
  const silverVine = (x, y, z) => {
    const s = Math.sin(x * 0.22 + y * 0.16 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0x8fa09a, 0xddeae3, s * 0.72 + 0.2);
  };
  const canopyLeaf = (x, y, z) => {
    const w = Math.sin(x * 0.2 + y * 0.15) + Math.cos(z * 0.22 - y * 0.17);
    if (w > 0.85) return 0x70be5c;
    if (w > 0.05) return 0x3d8236;
    return 0x255422;
  };
  const blossomMoss = (x, y, z) => (hash2(x >> 1, z >> 1, 431) > 0.82 ? 0x9df7d8 : canopyLeaf(x, y, z));
  const elfBrass = (x, y, z) => {
    const s = Math.sin(x * 0.22 + y * 0.2 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0x9a8340, 0xddc36b, s * 0.72 + 0.18);
  };
  const celadonGlaze = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const wave = Math.sin(r * 0.45) * 0.5 + 0.5;
    return lerpColorHex(0x3a6e64, 0x82c4b4, wave * 0.7 + 0.2);
  };
  const leyGlow = (x, y, z) => {
    const p = Math.sin(x * 0.3 + y * 0.32 + z * 0.3) * 0.5 + 0.5;
    return p > 0.65 ? 0xb9fff2 : p > 0.25 ? 0x24eaa8 : 0x0fa47f;
  };
  const forestSoil = paint('plaster', 0x423326, { plane: 'xz', variance: 0.09 });
  const dewGlass = 0x98efd8;

  // ---------------------------------------------------------------------------
  // 1. Woodland Glade Loam Apron, Carved Granite Dais & Threshold Steps (y = 0..10)
  // ---------------------------------------------------------------------------
  const daisTopY = 10;
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const cardinalToe = (Math.abs(dx) >= 49 && Math.abs(dz) <= 10) || (Math.abs(dz) >= 49 && Math.abs(dx) <= 10);
      if (r > 53.5 && !cardinalToe) continue;
      if (r > 46) {
        const isMoss = hash2(x >> 1, z >> 1, 439) > 0.36;
        g.set(x, 0, z, forestSoil(x, 0, z), 'soil');
        g.set(x, 1, z, isMoss ? canopyLeaf(x, 1, z) : forestSoil(x, 1, z), isMoss ? 'foliage' : 'soil');
      } else {
        g.set(x, 0, z, mossGranite(x, 0, z), 'stone');
        g.set(x, 1, z, mossGranite(x, 1, z), 'stone');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mossGranite, 'stone');

  // Lower step ring (y = 2..5) & upper carved granite dais (y = 6..10)
  for (let z = cz - 46; z <= cz + 46; z += 1) {
    for (let x = cx - 46; x <= cx + 46; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r <= 44.5) {
        for (let y = 2; y <= 5; y += 1) {
          g.set(x, y, z, y === 5 || r > 41 ? paleStoneXZ(x, y, z) : mossGranite(x, y, z), y === 5 || r > 41 ? 'ashlar' : 'stone');
        }
      }
      if (r <= 39.5) {
        for (let y = 6; y <= daisTopY; y += 1) {
          if (y === daisTopY) {
            // Inlaid concentric celadon leyline channel & brass compass spokes
            const ang = Math.atan2(dz, dx);
            const spoke = Math.abs(Math.sin(ang * 4)) < 0.08 && r >= 12 && r <= 34;
            if ((r >= 26.5 && r <= 29.0) || (r >= 17.5 && r <= 19.2)) {
              g.set(x, y, z, r >= 27.2 && r <= 28.2 ? leyGlow(x, y, z) : celadonGlaze(x, y, z), r >= 27.2 && r <= 28.2 ? 'emissive_rune' : 'glaze');
            } else if (spoke) {
              g.set(x, y, z, elfBrass(x, y, z), 'brass');
            } else {
              g.set(x, y, z, paleStoneXZ(x, y, z), 'ashlar');
            }
          } else {
            g.set(x, y, z, r > 36 ? paleStoneXZ(x, y, z) : mossGranite(x, y, z), r > 36 ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Broad welcoming carved stone steps on +Z and -Z framing the clear archway vista
  for (const dir of [-1, 1]) {
    g.box(cx - 18, 2, cz + dir * 39, cx + 18, 5, cz + dir * 48, paleStoneXZ, 'ashlar');
    g.box(cx - 16, 6, cz + dir * 35, cx + 16, 8, cz + dir * 42, paleStoneXZ, 'ashlar');
  }

  // Lush woodland fern clusters anchoring the dais skirt
  const fernSpots = [
    [cx - 42, 2, cz + 22], [cx + 42, 2, cz + 22],
    [cx - 42, 2, cz - 22], [cx + 42, 2, cz - 22],
    [cx - 26, 2, cz + 41], [cx + 26, 2, cz - 41],
    [cx + 26, 2, cz + 41], [cx - 26, 2, cz - 41],
  ];
  for (const [fx, fy, fz] of fernSpots) {
    drawFernTuft(g, fx, fy, fz, canopyLeaf, 6, 5);
    g.ellipsoid(fx, fy, fz, 2.8, 1.8, 2.8, blossomMoss, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Four Standing Granite Megaliths & Intertwined Pale-Birch Living Archway
  // ---------------------------------------------------------------------------
  // Megaliths positioned on the diagonals so +Z/-Z vistas are wide open (~1.80m+ clear span)
  const monolithAngles = [Math.PI * 0.24, Math.PI * 0.76, -Math.PI * 0.24, -Math.PI * 0.76];
  const monolithTops = [];
  for (let i = 0; i < 4; i += 1) {
    const ang = monolithAngles[i];
    const baseR = 32;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    const tx = -uz;
    const tz = ux;
    const mx0 = cx + ux * baseR;
    const mz0 = cz + uz * baseR;

    // Dressed plinth socket anchoring megalith
    g.box(mx0 - 7, daisTopY + 1, mz0 - 7, mx0 + 7, daisTopY + 6, mz0 + 7, paleStoneXZ, 'ashlar');

    const topY = 86 + (i % 2) * 4;
    for (let y = daisTopY + 3; y <= topY; y += 1) {
      const t = (y - (daisTopY + 3)) / (topY - (daisTopY + 3));
      // Lean gracefully inward toward center sky-arch
      const rad = baseR - t * 9.5;
      const halfW = 6.2 - t * 2.4;
      const halfD = 4.6 - t * 1.4;
      const sx = cx + ux * rad;
      const sz = cz + uz * rad;
      for (let d = -Math.ceil(halfD); d <= Math.ceil(halfD); d += 0.5) {
        for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 0.5) {
          if (Math.abs(w) > halfW - 0.8 && Math.abs(d) > halfD - 0.8) continue; // smooth chamfer corners
          const px = Math.round(sx + ux * d + tx * w);
          const pz = Math.round(sz + uz * d + tz * w);
          if (!g.inBounds(px, y, pz)) continue;
          // Recessed spiraling emerald leyline rune channel along inner & outer faces
          const runeWave = Math.sin(y * 0.25 + w * 0.5) > 0.68 || (Math.abs(w) <= 1.0 && y > 22 && y < topY - 10 && y % 3 !== 0);
          if (runeWave && Math.abs(d) >= halfD - 1.3) {
            g.set(px, y, pz, leyGlow(px, y, pz), 'emissive_rune');
          } else {
            const isCap = y >= topY - 2;
            g.set(px, y, pz, isCap ? canopyLeaf(px, y, pz) : mossGranite(px, y, pz), isCap ? 'foliage' : 'stone');
          }
        }
      }
      // Solid 6-connected brass rune collar bands tightly hugging standing stone
      if (y === 34 || y === 62) {
        const cD = halfD + 0.8;
        const cW = halfW + 0.8;
        for (let d = -Math.ceil(cD); d <= Math.ceil(cD); d += 0.5) {
          for (let w = -Math.ceil(cW); w <= Math.ceil(cW); w += 0.5) {
            if (Math.abs(w) < halfW - 1.2 && Math.abs(d) < halfD - 1.2) continue;
            if (Math.abs(w) > cW - 1.1 && Math.abs(d) > cD - 1.1) continue;
            const px = Math.round(sx + ux * d + tx * w);
            const pz = Math.round(sz + uz * d + tz * w);
            if (!g.inBounds(px, y, pz)) continue;
            g.set(px, y, pz, elfBrass, 'brass');
            g.set(px, y + 1, pz, elfBrass, 'brass');
          }
        }
      }
    }
    monolithTops.push([cx + ux * (baseR - 9.5), topY, cz + uz * (baseR - 9.5), ux, uz]);
  }

  // Twin sweeping intertwined pale-birch living archways vaulting across -X/+X -> overhead crown
  for (const sideX of [-1, 1]) {
    const baseX = cx + sideX * 36;
    const baseZ = cz;
    // Rooted flared birch buttresses gripping outer rim cleanly
    for (const rDz of [-7, 0, 7]) {
      drawBeam6(g, cx + sideX * 42, 4, cz + rDz, baseX - 1, 18, baseZ - 1, paleBirch, 'timber', 2, 2, 2);
    }
    // Braided double helix pale-birch archway soaring up to overhead halo ring (y = 104)
    const steps = 64;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const archAng = t * Math.PI * 0.5;
      const ax = cx + sideX * Math.cos(archAng) * 35;
      const ay = 14 + Math.sin(archAng) * 90;
      const braidR = (1 - t * 0.45) * 4.5;
      for (const strandSign of [-1, 1]) {
        const bAng = t * Math.PI * 3.4 + (strandSign > 0 ? Math.PI : 0);
        const bx = ax + Math.cos(bAng) * braidR * 0.45;
        const bz = cz + Math.sin(bAng) * braidR;
        const rad = 2.6 - t * 0.8;
        g.ellipsoid(bx, ay, bz, rad, rad, rad, paleBirch, 'timber');
        // Leafy canopy drapes bursting around upper living arch crown
        if (t > 0.46 && s % 4 === 0) {
          g.ellipsoid(bx + sideX * 1.5, ay + 2.5, bz + (s % 8 === 0 ? 2 : -2), 4.2, 2.8, 3.8, blossomMoss, 'foliage');
        }
      }
    }
  }

  // Living birch ring beams tying all 4 megalith tops into the soaring canopy arch (zero disconnected arcs!)
  const archLinks = [[0, 1], [1, 3], [3, 2], [2, 0]];
  for (const [ia, ib] of archLinks) {
    const [x0, y0, z0] = monolithTops[ia];
    const [x1, y1, z1] = monolithTops[ib];
    const midX = (x0 + x1) * 0.5;
    const midZ = (z0 + z1) * 0.5;
    const liftY = (ia === 0 || ia === 3) ? 16 : 8; // Higher soaring arches on +Z/-Z entrance sides!
    const segs = 16;
    for (let s = 0; s < segs; s += 1) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const qx0 = x0 + (x1 - x0) * t0;
      const qz0 = z0 + (z1 - z0) * t0;
      const qy0 = y0 + (y1 - y0) * t0 + Math.sin(t0 * Math.PI) * liftY;
      const qx1 = x0 + (x1 - x0) * t1;
      const qz1 = z0 + (z1 - z0) * t1;
      const qy1 = y0 + (y1 - y0) * t1 + Math.sin(t1 * Math.PI) * liftY;
      drawLine6(g, qx0, qy0, qz0, qx1, qy1, qz1, paleBirch, 'timber', 2.0);
      if (s % 3 === 1) {
        g.ellipsoid((qx0 + qx1) * 0.5, (qy0 + qy1) * 0.5 + 2.5, (qz0 + qz1) * 0.5, 4.0, 2.5, 4.0, blossomMoss, 'foliage');
      }
    }
    // Hanging emerald dew-lantern on thick 2-vox brass stem under side arches
    if (ia === 1 || ia === 2) {
      const lx = Math.round(midX);
      const lz = Math.round(midZ);
      drawBeam6(g, lx, 89, lz, lx, 75, lz, elfBrass, 'brass', 1, 1, 1);
      g.box(lx - 1, 74, lz - 1, lx + 2, 75, lz + 2, elfBrass, 'brass');
      g.box(lx - 1, 68, lz - 1, lx + 2, 69, lz + 2, elfBrass, 'brass');
      g.box(lx - 1, 70, lz - 1, lx + 2, 73, lz + 2, dewGlass, 'glass');
      g.box(lx, 70, lz, lx + 1, 73, lz + 1, leyGlow, 'emissive_rune');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Central Luminous Faceted Crystal Monolith Spire & Rooted Silver-Vines
  // ---------------------------------------------------------------------------
  // Carved stepped hexagonal granite focus cradle at center (y = 11..23)
  for (let y = daisTopY + 1; y <= 23; y += 1) {
    const r = y <= 14 ? 17.5 : y <= 18 ? 14.5 : 12.0;
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        if (hexNorm(dx, dz, r) <= 1.0) {
          const isBrassRing = y === 15 || y === 23;
          g.set(cx + dx, y, cz + dz, isBrassRing ? elfBrass(cx + dx, y, cz + dz) : mossGranite(cx + dx, y, cz + dz), isBrassRing ? 'brass' : 'stone');
        }
      }
    }
  }

  // 4 smaller subsidiary faceted emerald-cyan crystal shards sprouting from cradle
  const subShards = [
    [cx - 9, cz + 7, -5, 4, 48, 3.8],
    [cx + 9, cz + 7, 5, 4, 52, 4.0],
    [cx - 9, cz - 7, -4, -5, 45, 3.6],
    [cx + 9, cz - 7, 5, -4, 50, 3.9],
  ];
  for (const [sx, sz, tx, tz, sy1, rad] of subShards) {
    drawCrystalSpire(g, {
      cx: sx,
      cz: sz,
      y0: 18,
      y1: sy1,
      baseRadius: rad * 0.85,
      midRadius: rad,
      tipRadius: 1.3,
      shoulderT: 0.68,
      tiltX: tx,
      tiltZ: tz,
      deepHex: 0x0b7365,
      midHex: 0x1ee2a8,
      highHex: 0xa6fff0,
      matKey: 'emissive_rune',
    });
  }

  // Central hero emerald-cyan leyline crystal monolith spire crowning exact y = 127 (6.40m!)
  drawCrystalSpire(g, {
    cx,
    cz,
    y0: 21,
    y1: 127,
    baseRadius: 7.5,
    midRadius: 11.2,
    tipRadius: 1.5,
    shoulderT: 0.74,
    deepHex: 0x0a6c65,
    midHex: 0x1de6ac,
    highHex: 0xbafff4,
    matKey: 'emissive_rune',
    rotOffset: Math.PI / 6,
  });

  // 6 thick intertwined 2-vox-minimum rooted silver-vines anchoring dais -> cradle -> monolith!
  for (let i = 0; i < 6; i += 1) {
    const baseAng = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const vineSteps = 34;
    for (let s = 0; s < vineSteps; s += 1) {
      const t0 = s / vineSteps;
      const t1 = (s + 1) / vineSteps;
      const a0 = baseAng + t0 * 1.45;
      const a1 = baseAng + t1 * 1.45;
      const r0 = 24 - Math.sin(t0 * Math.PI * 0.65) * 14.2 + (t0 < 0.2 ? (0.2 - t0) * 10 : 0);
      const r1 = 24 - Math.sin(t1 * Math.PI * 0.65) * 14.2 + (t1 < 0.2 ? (0.2 - t1) * 10 : 0);
      const y0 = 10 + t0 * 78;
      const y1 = 10 + t1 * 78;
      const vx0 = cx + Math.cos(a0) * r0;
      const vz0 = cz + Math.sin(a0) * r0;
      const vx1 = cx + Math.cos(a1) * r1;
      const vz1 = cz + Math.sin(a1) * r1;
      // 2x2-aligned minimum thickness keeps every single vine 6-connected at LOD1!
      const isBand = (s === 10 || s === 22);
      drawBeam6(g, vx0, y0, vz0, vx1, y1, vz1, isBand ? elfBrass : silverVine, isBand ? 'brass' : 'timber', 1, 1, 1);
      if (s > 10 && s < 28 && s % 8 === 0) {
        g.ellipsoid(vx0, y0, vz0, 2.2, 1.5, 2.2, canopyLeaf, 'foliage');
      }
    }
  }

  // Tie upper birch archway crown smoothly down to a slender silver-vine collar near monolith shoulder
  // (ensuring the birch arch visually cradles the crystal peak from every angle)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rx = cx + Math.cos(a) * 14;
    const rz = cz + Math.sin(a) * 14;
    drawBeam6(g, cx + Math.cos(a) * 9, 98, cz + Math.sin(a) * 9, rx, 102, rz, silverVine, 'timber', 1, 1, 1);
    drawBeam6(g, rx, 102, rz, cx + Math.cos(a) * 20, 92, cz + Math.sin(a) * 20, elfBrass, 'brass', 1, 1, 1);
  }
  // Subtle brass equatorial cradle ring wrapping crystal monolith at y = 96..98
  for (let a = 0; a < 32; a += 1) {
    const th = (a / 32) * Math.PI * 2;
    const rx = cx + Math.cos(th) * 11.2;
    const rz = cz + Math.sin(th) * 11.2;
    g.box(Math.round(rx) - 1, 96, Math.round(rz) - 1, Math.round(rx) + 1, 98, Math.round(rz) + 1, elfBrass, 'brass');
  }

  // Low druid carved offering lectern on +Z outer approach
  g.box(cx - 4, 9, cz + 29, cx + 4, 18, cz + 35, paleStoneXZ, 'ashlar');
  g.box(cx - 5, 18, cz + 28, cx + 5, 20, cz + 36, elfBrass, 'brass');
  g.box(cx - 2, 20, cz + 30, cx + 2, 21, cz + 34, celadonGlaze, 'glaze');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_step`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 1.9,
      maxZ: 2.5,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_leyline_dais`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.9,
      maxZ: 1.9,
      topY: 0.55,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_step`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -2.5,
      maxZ: -1.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishArcaneHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.11,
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
  name: '翡翠枝盟地脉立石圣枢',
  nameEn: 'Emerald Bough Leyline Standing Nexus',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
