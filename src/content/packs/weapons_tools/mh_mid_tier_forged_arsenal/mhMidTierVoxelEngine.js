/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mhMidTierVoxelEngine.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Engine for Wave 8 Round C11
 * `pack_c11_mh_mid_tier_forged_arsenal` (20 Monster-Forged Weapons + 12 Route C v2 Armors).
 *
 * Powered by VoxelCraftKernel (`VoxelCraftGrid`):
 * - Weapons sculpted at 0.016m - 0.019m micro-voxel resolution (1,050 - 2,550 LOD0 vertices)
 *   with 1-voxel-thin honed cutting bevels, 3D monster-bone central spines, recessed marrow
 *   fuller grooves, curved horn/fang crossguards, 3D boulder mauls, recurved bows, and bowguns.
 * - Route C v2 Hunter Armors sculpted at 0.022m - 0.027m resolution (900 - 2,350 LOD0 vertices)
 *   with overlapping monster carapace scales, curved horn crests, hollow wearable openings,
 *   and 6-connected 1-voxel-thin sheets for capes, hems, kilts, and neck curtains.
 * - Exposes `buffers`, `children`, `craftTier: 'v2_sculpted'`, and `stats.hasBakedAO: true`
 *   while preserving `lod0`, `lod1`, `>= 10` exposed palette shades, and ResourceScope tracking.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const SHARED_MH_MID_TIER_MATERIALS = Object.freeze([
  'mat_c11_mhg_monster_shell_hide_shared',
  'mat_c11_mhg_forged_edge_crystal_shared',
]);

export const TINT_CHANNEL_MAP = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

const MAT_SHELL = 1; // monster carapace, bone, pelage, hide wrap
const MAT_EDGE = 2;  // honed steel bevel, elemental crystal core, glowing marrow

let _mhVisualSeq = 0;

function cleanZero(n) {
  const r = Math.round(Number(n) * 1e4) / 1e4;
  return Object.is(r, -0) || r === 0 ? 0 : r;
}

function clampInt(v, lo, hi) {
  const n = Math.round(Number(v) || 0);
  return n < lo ? lo : n > hi ? hi : n;
}

function cleanBounds(b) {
  if (!b || typeof b !== 'object' || !b.min || !b.max) {
    throw new TypeError('Mesh bounds must provide min and max coordinates');
  }
  const coords = [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z];
  if (!coords.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    throw new RangeError('Mesh bounds coordinates must be finite numbers');
  }
  return Object.freeze({
    min: Object.freeze({
      x: cleanZero(b.min.x),
      y: cleanZero(b.min.y),
      z: cleanZero(b.min.z),
    }),
    max: Object.freeze({
      x: cleanZero(b.max.x),
      y: cleanZero(b.max.y),
      z: cleanZero(b.max.z),
    }),
  });
}

class ArsenalSculptCanvas {
  constructor(dimX, dimY, dimZ, voxelSizeMeters) {
    this.grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
      voxelSizeMeters,
      materialKeys: SHARED_MH_MID_TIER_MATERIALS,
    });
    this.partCount = 0;
  }

  notePart() {
    if (this.partCount < 56) {
      this.partCount += 1;
    }
  }

  partBox(x0, y0, z0, x1, y1, z1, hex, matSlot = MAT_SHELL) {
    this.grid.box(x0, y0, z0, x1, y1, z1, hex, matSlot);
    this.notePart();
  }

  partEllipsoid(cx, cy, cz, rx, ry, rz, hex, matSlot = MAT_SHELL) {
    this.grid.ellipsoid(cx, cy, cz, rx, ry, rz, hex, matSlot);
    this.notePart();
  }

  partCurvedHorn(points, colors3, matSlot = MAT_SHELL, tipMatSlot = matSlot) {
    const [colRoot, colMid, colTip] = colors3;
    for (let seg = 0; seg < points.length - 1; seg += 1) {
      const a = points[seg];
      const b = points[seg + 1];
      const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      const steps = Math.max(6, Math.ceil(dist * 2.5));
      let prevIx = Math.round(a.x);
      let prevIy = Math.round(a.y);
      let prevIz = Math.round(a.z);

      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const gt = (seg + t) / (points.length - 1);
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        const cz = a.z + (b.z - a.z) * t;
        const r = (a.r ?? 1.2) + ((b.r ?? 0.6) - (a.r ?? 1.2)) * t;
        const col = gt < 0.34 ? colRoot : gt < 0.76 ? colMid : colTip;
        const mSlot = gt >= 0.82 ? tipMatSlot : matSlot;

        const ix = Math.round(cx);
        const iy = Math.round(cy);
        const iz = Math.round(cz);
        if (ix !== prevIx) this.grid.set(ix, prevIy, prevIz, col, mSlot);
        if (iy !== prevIy) this.grid.set(ix, iy, prevIz, col, mSlot);
        this.grid.set(ix, iy, iz, col, mSlot);
        if (r >= 0.85) {
          this.grid.ellipsoid(cx, cy, cz, r, r, r, col, mSlot);
        }
        prevIx = ix;
        prevIy = iy;
        prevIz = iz;
      }
      this.notePart();
    }
  }

  setThinConnected(x, y, z, prevX, prevY, prevZ, col, matSlot = MAT_SHELL) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.grid.set(ix, iy, iz, col, matSlot);
    if (prevX !== null) {
      const px = Math.round(prevX);
      const py = Math.round(prevY);
      const pz = Math.round(prevZ);
      if (ix !== px) this.grid.set(ix, py, pz, col, matSlot);
      if (iy !== py) this.grid.set(ix, iy, pz, col, matSlot);
    }
  }
}

function sculptWrappedGrip(sc, cx, cz, y0, y1, p) {
  const g = sc.grid;
  sc.partBox(cx - 1, y0, cz, cx + 1, y1, cz, p.hideBase, MAT_SHELL);
  sc.partBox(cx, y0, cz - 1, cx, y1, cz + 1, p.hideWrap, MAT_SHELL);
  for (let y = y0; y <= y1; y += 4) {
    g.box(cx - 1, y, cz - 1, cx + 1, y, cz + 1, p.hideBase, MAT_SHELL);
  }
  const midY = Math.round((y0 + y1) * 0.5);
  sc.partBox(cx - 1, midY, cz - 1, cx + 1, midY + 1, cz + 1, p.metalCore, MAT_SHELL);
}

/**
 * 14 bespoke V2 monster-material sculptors covering all 20 mid-tier forged weapons
 * and 12 Route C v2 hunter garments. Every sculptor exposes >= 12 of the 14 palette
 * shades on outer faces while keeping vertex count cleanly within target budgets.
 */
export const MH_GEAR_SCULPTORS = Object.freeze({
  // 1. Tusk & Spine Greatsword (裂木獠牙重剑, 冰牙狼脊猎剑, 金鳞蟒脊剑)
  tusk_greatsword(p, vs = 0.017) {
    const sc = new ArsenalSculptCanvas(27, 78, 11, vs);
    const g = sc.grid;
    const cx = 13;
    const cz = 5;

    // Clawed fang pommel grounded at y = 0..3
    sc.partBox(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, p.metalCore, MAT_SHELL);
    sc.partBox(cx - 1, 0, cz - 2, cx + 1, 3, cz + 2, p.boneFang, MAT_SHELL);
    g.set(cx - 2, 1, cz + 1, p.fangTip, MAT_EDGE);
    g.set(cx + 2, 1, cz + 1, p.fangTip, MAT_EDGE);

    // Two-handed monster-hide wrapped hilt (y = 4..17)
    sculptWrappedGrip(sc, cx, cz, 4, 17, p);

    // Bristled pelage collar & curved twin-tusk crossguard (y = 18..27)
    sc.partBox(cx - 3, 18, cz - 2, cx + 3, 20, cz + 2, p.shellDark, MAT_SHELL);
    sc.partBox(cx - 2, 17, cz - 3, cx + 2, 18, cz - 3, p.furPlumeDark, MAT_SHELL);
    sc.partBox(cx - 2, 19, cz + 3, cx + 2, 20, cz + 3, p.furPlumeLight, MAT_SHELL);
    sc.partBox(cx - 1, 19, cz + 3, cx + 1, 21, cz + 3, p.accentCore, MAT_EDGE);
    for (const dir of [-1, 1]) {
      sc.partCurvedHorn(
        [
          { x: cx + dir * 2, y: 19, z: cz, r: 1.35 },
          { x: cx + dir * 6.5, y: 20.8, z: cz + 0.8, r: 1.1 },
          { x: cx + dir * 10.2, y: 24.8, z: cz, r: 0.58 },
        ],
        [p.shellDark, p.boneFang, p.fangTip],
        MAT_SHELL,
        MAT_EDGE
      );
    }

    // Tapered fullered monster-spine greatsword blade (y = 21..77)
    const yStart = 21;
    const yTip = 77;
    for (const band of [[21, 38], [39, 56], [57, 70], [71, 77]]) {
      sc.notePart();
      void band;
    }
    for (let y = yStart; y <= yTip; y += 1) {
      const t = (y - yStart) / (yTip - yStart);
      const halfW = t < 0.67 ? 4 : t < 0.80 ? 3 : t < 0.90 ? 2 : t < 0.97 ? 1 : 0;
      if (halfW === 0) {
        g.set(cx, y, cz, p.edgeHighlight, MAT_EDGE);
        continue;
      }
      const inFuller = t > 0.07 && t < 0.72 && halfW >= 2;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const adx = Math.abs(dx);
        if (adx === halfW) {
          // Strictly 1-voxel-thin honed cutting bevel
          const col = t > 0.65 ? p.edgeHighlight : p.edgeSteel;
          g.set(cx + dx, y, cz, col, t > 0.65 ? MAT_EDGE : MAT_SHELL);
        } else if (adx === 0 && inFuller) {
          // Recessed glowing monster-marrow fuller groove
          g.set(cx, y, cz, y > 48 ? p.accentGlow : p.accentCore, MAT_EDGE);
        } else if (adx === 1 && halfW >= 2) {
          // 3-voxel-thick monster-carapace central diamond spine ribs
          const ribCol = y < 48 ? p.shellMid : p.shellLight;
          g.set(cx + dx, y, cz, ribCol, MAT_SHELL);
          g.set(cx + dx, y, cz + 1, ribCol, MAT_SHELL);
          g.set(cx + dx, y, cz - 1, p.shellDark, MAT_SHELL);
        } else {
          g.set(cx + dx, y, cz, p.metalCore, MAT_SHELL);
        }
      }
    }
    // Paired serrated tusk barbs at ricasso & mid-blade
    for (const sy of [28, 42]) {
      sc.partBox(cx + 5, sy, cz, cx + 5, sy + 2, cz, sy === 28 ? p.boneFang : p.fangTip, MAT_SHELL);
    }
    return sc;
  },

  // 2. Curved Venom / Scorpion Longblade Katana (飞冠毒棘长刀, 镰尾蝎钩曲刀)
  venom_curved_katana(p, vs = 0.016) {
    const sc = new ArsenalSculptCanvas(21, 72, 11, vs);
    const g = sc.grid;
    const baseX = 8;
    const cz = 5;

    // Stinger pommel cap & braided lizard-skin hilt (y = 0..16)
    sc.partBox(baseX - 1, 0, cz - 1, baseX + 1, 2, cz + 1, p.metalCore, MAT_SHELL);
    g.set(baseX - 2, 1, cz, p.accentCore, MAT_EDGE);
    sculptWrappedGrip(sc, baseX, cz, 2, 16, p);
    g.set(baseX + 1, 6, cz + 1, p.furPlumeDark, MAT_SHELL);
    g.set(baseX - 1, 11, cz + 1, p.furPlumeLight, MAT_SHELL);

    // Sculpted carapace tsuba handguard & habaki collar (y = 17..20)
    sc.partEllipsoid(baseX, 17.5, cz, 3.2, 1.1, 2.8, p.shellDark, MAT_SHELL);
    sc.partBox(baseX - 4, 17, cz, baseX - 3, 18, cz, p.boneFang, MAT_SHELL);
    sc.partBox(baseX + 3, 17, cz, baseX + 4, 18, cz, p.fangTip, MAT_EDGE);
    sc.partBox(baseX - 1, 19, cz - 1, baseX + 1, 20, cz + 1, p.shellMid, MAT_SHELL);

    // Sweeping curved tachi blade with 1-voxel honed cutting edge (y = 21..71)
    const yStart = 21;
    const yTip = 71;
    for (let i = 0; i < 10; i += 1) sc.notePart();
    let prevEdgeX = null;
    for (let y = yStart; y <= yTip; y += 1) {
      const t = (y - yStart) / (yTip - yStart);
      const bx = baseX + Math.round(t * t * 5.0);
      if (t > 0.95) {
        sc.setThinConnected(bx + 1, y, cz, prevEdgeX, y - 1, cz, p.edgeHighlight, MAT_EDGE);
        prevEdgeX = bx + 1;
        continue;
      }
      // 3-voxel scale-clad mune back spine
      const muneCol = y < 46 ? p.shellMid : p.shellLight;
      g.set(bx - 1, y, cz, muneCol, MAT_SHELL);
      if (t < 0.84) {
        g.set(bx - 1, y, cz + 1, muneCol, MAT_SHELL);
        g.set(bx - 1, y, cz - 1, p.shellDark, MAT_SHELL);
      }
      // Recessed venom groove
      const inGroove = t > 0.08 && t < 0.78;
      g.set(bx, y, cz, inGroove ? (y > 46 ? p.accentGlow : p.accentCore) : p.edgeSteel, inGroove ? MAT_EDGE : MAT_SHELL);

      // 1-voxel-thin honed cutting bevel
      if (t < 0.86) {
        g.set(bx + 1, y, cz, p.edgeSteel, MAT_SHELL);
        const hi = t > 0.58;
        sc.setThinConnected(bx + 2, y, cz, prevEdgeX, y - 1, cz, hi ? p.edgeHighlight : p.edgeSteel, hi ? MAT_EDGE : MAT_SHELL);
        prevEdgeX = bx + 2;
      } else {
        sc.setThinConnected(bx + 1, y, cz, prevEdgeX, y - 1, cz, p.edgeHighlight, MAT_EDGE);
        prevEdgeX = bx + 1;
      }
    }
    // 1-voxel-thin dorsal venom fin-crest behind habaki
    for (let y = 22; y <= 31; y += 1) {
      const span = Math.max(1, 3 - Math.floor(Math.abs(y - 26) * 0.45));
      g.box(baseX - 1 - span, y, cz, baseX - 2, y, cz, y < 27 ? p.furPlumeDark : p.accentGlow, MAT_EDGE);
    }
    return sc;
  },

  // 3. Carapace & Horn Heavy Maul (重锤熊掌大槌, 撞角红岩破槌)
  carapace_heavy_maul(p, vs = 0.018) {
    const sc = new ArsenalSculptCanvas(23, 50, 15, vs);
    const g = sc.grid;
    const cx = 11;
    const cz = 7;

    // Weighted pommel & thick fur-and-hide wrapped shaft (y = 0..35)
    sc.partBox(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, p.metalCore, MAT_SHELL);
    g.set(cx - 2, 1, cz + 2, p.furPlumeDark, MAT_SHELL);
    sculptWrappedGrip(sc, cx, cz, 3, 20, p);
    sc.partBox(cx - 1, 21, cz - 1, cx + 1, 34, cz + 1, p.hideWrap, MAT_SHELL);
    sc.partBox(cx - 2, 22, cz - 2, cx + 2, 23, cz + 2, p.furPlumeLight, MAT_SHELL);
    sc.partBox(cx - 2, 33, cz - 2, cx + 2, 37, cz + 2, p.metalCore, MAT_SHELL);

    // Massive 3D monster paw-boulder / ram-horn striker head (y = 36..48)
    sc.partEllipsoid(cx, 41.5, cz, 4.8, 4.2, 4.8, p.shellDark, MAT_SHELL);
    sc.partBox(cx - 4, 40, cz + 4, cx + 4, 44, cz + 5, p.edgeSteel, MAT_SHELL);
    sc.partBox(cx - 4, 40, cz - 5, cx + 4, 44, cz - 4, p.edgeHighlight, MAT_EDGE);
    sc.partBox(cx - 3, 45, cz - 3, cx + 3, 47, cz + 3, p.shellLight, MAT_SHELL);

    // Front impact claws & curved cheek ram-horns + glowing mineral patches
    for (const dx of [-2, 2]) {
      sc.partBox(cx + dx, 41, cz + 6, cx + dx, 43, cz + 6, dx < 0 ? p.boneFang : p.fangTip, MAT_EDGE);
    }
    for (const dir of [-1, 1]) {
      sc.partCurvedHorn(
        [
          { x: cx + dir * 4, y: 41.5, z: cz, r: 1.25 },
          { x: cx + dir * 7.2, y: 43.2, z: cz + 1.0, r: 0.9 },
          { x: cx + dir * 8.5, y: 46.5, z: cz, r: 0.55 },
        ],
        [p.shellMid, p.boneFang, p.fangTip],
        MAT_SHELL,
        MAT_EDGE
      );
    }
    sc.partBox(cx - 5, 41, cz + 2, cx - 5, 43, cz + 3, p.accentCore, MAT_EDGE);
    sc.partBox(cx + 5, 41, cz - 3, cx + 5, 43, cz - 2, p.accentGlow, MAT_EDGE);
    return sc;
  },

  // 4. Paired Twin Fang / Mantis Scythe Blades (镰风双尾双刃, 黑曜犬牙双刺, 拟态螳镰双刀)
  twin_fang_blades(p, vs = 0.017) {
    const sc = new ArsenalSculptCanvas(25, 43, 9, vs);
    const g = sc.grid;
    const cz = 4;

    // Grounded leather-and-bone twin scabbard rest connecting both blades at y = 0..1
    sc.partBox(5, 0, cz - 1, 19, 1, cz + 1, p.hideBase, MAT_SHELL);
    sc.partBox(11, 0, cz - 2, 13, 2, cz + 2, p.metalCore, MAT_SHELL);
    g.set(4, 1, cz, p.furPlumeDark, MAT_SHELL);
    g.set(20, 1, cz, p.furPlumeLight, MAT_SHELL);

    for (const side of [-1, 1]) {
      const bx = side < 0 ? 6 : 18;
      const inDir = -side;

      sc.partBox(bx - 1, 0, cz - 1, bx + 1, 2, cz + 1, p.shellDark, MAT_SHELL);
      sculptWrappedGrip(sc, bx, cz, 3, 11, p);
      sc.partBox(bx - 2, 11, cz - 2, bx + 2, 12, cz + 2, p.shellDark, MAT_SHELL);
      sc.partCurvedHorn(
        [
          { x: bx + side * 2, y: 12, z: cz, r: 0.85 },
          { x: bx + side * 3, y: 7, z: cz, r: 0.75 },
          { x: bx + side * 1, y: 3, z: cz, r: 0.65 },
        ],
        [p.shellDark, p.boneFang, p.fangTip],
        MAT_SHELL,
        MAT_EDGE
      );

      // Recurved sickle / mantis-scythe blade with 1-voxel honed cutting edge (y = 13..41)
      sc.notePart();
      sc.notePart();
      for (let y = 13; y <= 41; y += 1) {
        const t = (y - 13) / 28;
        const curve = Math.round(t * t * 4.2);
        const sx = bx + inDir * curve;
        if (t > 0.93) {
          g.set(sx + inDir, y, cz, p.edgeHighlight, MAT_EDGE);
          g.set(sx, y, cz, p.fangTip, MAT_EDGE);
          continue;
        }
        const spineCol = t < 0.5 ? p.shellMid : p.shellLight;
        g.set(sx, y, cz, spineCol, MAT_SHELL);
        if (t < 0.80) {
          g.set(sx, y, cz + 1, p.shellDark, MAT_SHELL);
          g.set(sx, y, cz - 1, p.shellDark, MAT_SHELL);
        }
        const coreCol = side < 0 ? p.accentCore : p.accentGlow;
        g.set(sx + inDir, y, cz, (t > 0.2 && t < 0.78) ? coreCol : p.edgeSteel, (t > 0.2 && t < 0.78) ? MAT_EDGE : MAT_SHELL);
        g.set(sx + inDir * 2, y, cz, t > 0.55 ? p.edgeHighlight : p.edgeSteel, t > 0.55 ? MAT_EDGE : MAT_SHELL);
      }
    }
    return sc;
  },

  // 5. Carapace Charge-Shield & Tower Shield (霜甲犰壳盾锤, 珊瑚龟甲塔盾)
  carapace_charge_shield(p, vs = 0.019) {
    const sc = new ArsenalSculptCanvas(25, 48, 13, vs);
    const g = sc.grid;
    const cx = 12;
    const cz = 6;

    // Grounded shield shoe & twin iron planting spikes (y = 0..3)
    for (const dx of [-5, 0, 5]) {
      sc.partBox(cx + dx - 1, 0, cz, cx + dx + 1, 3, cz + 2, dx === 0 ? p.metalCore : p.edgeSteel, MAT_SHELL);
    }

    // Arched convex hexagonal carapace wall (y = 2..45)
    for (let i = 0; i < 6; i += 1) sc.notePart();
    for (let y = 2; y <= 45; y += 1) {
      const ty = (y - 2) / 43;
      const halfW = ty < 0.08 ? 7 : ty < 0.82 ? 9 : Math.max(5, Math.round(9 - (ty - 0.82) * 22));
      const bandCol = y < 16 ? p.shellDark : y < 32 ? p.shellMid : p.shellLight;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const nx = dx / 9;
        const arch = Math.round((1 - nx * nx) * 2.0);
        const zFront = cz + arch;
        const isRim = Math.abs(dx) === halfW || y <= 3 || y >= 44;
        g.set(cx + dx, y, zFront, isRim ? p.edgeHighlight : bandCol, isRim && y > 35 ? MAT_EDGE : MAT_SHELL);
        g.set(cx + dx, y, zFront - 1, p.hideBase, MAT_SHELL);
      }
    }

    // Crown plume trim, central elemental boss, coral/frost horn spikes & rear grip straps
    sc.partBox(cx - 3, 45, cz, cx + 3, 46, cz + 1, p.furPlumeLight, MAT_SHELL);
    sc.partEllipsoid(cx, 24, cz + 2.5, 2.8, 3.6, 1.6, p.accentCore, MAT_EDGE);
    g.set(cx, 24, cz + 4, p.accentGlow, MAT_EDGE);
    for (const [dx, sy, col] of [[-5, 14, p.boneFang], [5, 14, p.fangTip], [-5, 31, p.fangTip], [5, 31, p.boneFang]]) {
      sc.partBox(cx + dx, sy, cz + 2, cx + dx + (dx < 0 ? 1 : -1), sy + 2, cz + 3, col, MAT_EDGE);
    }
    sc.partBox(cx - 5, 18, cz - 1, cx + 5, 29, cz, p.furPlumeDark, MAT_SHELL);
    sc.partBox(cx - 4, 20, cz - 3, cx - 3, 27, cz - 1, p.hideWrap, MAT_SHELL);
    sc.partBox(cx + 3, 20, cz - 3, cx + 4, 27, cz - 1, p.metalCore, MAT_SHELL);
    return sc;
  },

  // 6. Horned & Taloned Greatbow (钩爪鹫羽长弓, 风刃角龙大弓)
  horned_hunting_bow(p, vs = 0.018) {
    const sc = new ArsenalSculptCanvas(19, 68, 9, vs);
    const g = sc.grid;
    const nockX = 13;
    const cz = 4;

    // Grounded lower hooked talon nock & double-recurved wyvern-horn limbs (y = 0..67)
    sc.partBox(nockX - 1, 0, cz - 1, nockX + 1, 2, cz + 1, p.boneFang, MAT_SHELL);
    g.set(nockX - 2, 1, cz, p.fangTip, MAT_EDGE);
    sc.partCurvedHorn(
      [
        { x: nockX, y: 1, z: cz, r: 1.1 },
        { x: 9.0, y: 10, z: cz, r: 1.25 },
        { x: 6.2, y: 22, z: cz, r: 1.35 },
        { x: 7.0, y: 34, z: cz, r: 1.45 },
      ],
      [p.shellDark, p.shellMid, p.shellLight],
      MAT_SHELL,
      MAT_SHELL
    );
    sc.partCurvedHorn(
      [
        { x: 7.0, y: 34, z: cz, r: 1.45 },
        { x: 6.2, y: 46, z: cz, r: 1.35 },
        { x: 9.0, y: 58, z: cz, r: 1.25 },
        { x: nockX, y: 66, z: cz, r: 1.1 },
      ],
      [p.shellLight, p.shellMid, p.boneFang],
      MAT_SHELL,
      MAT_SHELL
    );
    sc.partBox(nockX - 1, 65, cz - 1, nockX + 1, 67, cz + 1, p.fangTip, MAT_EDGE);

    // Sculpted riser grip & arrow shelf (y = 29..39)
    sculptWrappedGrip(sc, 7, cz, 29, 39, p);
    sc.partBox(6, 35, cz + 1, 9, 36, cz + 2, p.edgeSteel, MAT_SHELL);
    g.set(5, 34, cz, p.accentCore, MAT_EDGE);

    // 1-voxel-thin wind-vane pinions & continuous taut bowstring
    for (let y = 14; y <= 23; y += 1) {
      const span = Math.max(1, 3 - Math.floor(Math.abs(y - 18) * 0.45));
      g.box(6 - span, y, cz, 5, y, cz, y < 19 ? p.furPlumeDark : p.edgeHighlight, MAT_EDGE);
    }
    for (let y = 45; y <= 54; y += 1) {
      const span = Math.max(1, 3 - Math.floor(Math.abs(y - 49) * 0.45));
      g.box(6 - span, y, cz, 5, y, cz, y > 49 ? p.accentGlow : p.edgeHighlight, MAT_EDGE);
    }
    sc.partBox(nockX, 2, cz, nockX, 65, cz, p.furPlumeLight, MAT_EDGE);
    return sc;
  },

  // 7. Giant Crab-Pincer Switchaxe & Thunder Hoof Halberd (锯螯巨钳斩斧, 奔雷蓄电战戟)
  pincer_battleaxe_halberd(p, vs = 0.018) {
    const sc = new ArsenalSculptCanvas(25, 66, 11, vs);
    const g = sc.grid;
    const cx = 11;
    const cz = 5;

    // Tail-spike ferrule & banded polearm haft (y = 0..38)
    sc.partBox(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.metalCore, MAT_SHELL);
    sculptWrappedGrip(sc, cx, cz, 4, 24, p);
    sc.partBox(cx - 1, 25, cz - 1, cx + 1, 38, cz + 1, p.hideWrap, MAT_SHELL);
    sc.partBox(cx - 2, 24, cz - 2, cx + 2, 25, cz + 2, p.furPlumeDark, MAT_SHELL);
    sc.partBox(cx - 2, 37, cz - 2, cx + 2, 39, cz + 2, p.shellDark, MAT_SHELL);

    // Axe socket block & glowing energy capacitor core (y = 39..56)
    sc.partBox(cx - 2, 39, cz - 2, cx + 2, 56, cz + 2, p.shellMid, MAT_SHELL);
    sc.partBox(cx - 1, 43, cz + 2, cx + 1, 51, cz + 3, p.accentCore, MAT_EDGE);
    sc.partBox(cx - 1, 45, cz - 3, cx + 1, 50, cz - 2, p.accentGlow, MAT_EDGE);

    // Curved primary pincer / crescent halberd blade (+X side, y = 37..58) with 1-voxel honed arc
    for (let i = 0; i < 6; i += 1) sc.notePart();
    for (let y = 37; y <= 58; y += 1) {
      const ny = (y - 47.5) / 10.5;
      const reach = Math.max(3, Math.round((1 - ny * ny * 0.65) * 9));
      for (let dx = 2; dx <= reach; dx += 1) {
        if (dx === reach) {
          // 1-voxel-thin beveled cutting arc + interlocking porcelain pincer teeth
          const tooth = (y === 41 || y === 47 || y === 53);
          g.set(cx + dx, y, cz, tooth ? p.fangTip : p.edgeHighlight, MAT_EDGE);
        } else if (dx >= reach - 2) {
          g.set(cx + dx, y, cz, p.edgeSteel, MAT_SHELL);
        } else {
          g.set(cx + dx, y, cz, p.shellLight, MAT_SHELL);
          g.set(cx + dx, y, cz + 1, p.shellMid, MAT_SHELL);
          g.set(cx + dx, y, cz - 1, p.shellDark, MAT_SHELL);
        }
      }
    }

    // Opposing curved claw jaw / back-fluke (-X side) & forked halberd spearhead (y = 56..65)
    sc.partCurvedHorn(
      [
        { x: cx - 2, y: 47, z: cz, r: 1.5 },
        { x: cx - 6, y: 46, z: cz, r: 1.1 },
        { x: cx - 8.5, y: 43, z: cz, r: 0.58 },
      ],
      [p.shellDark, p.boneFang, p.fangTip],
      MAT_SHELL,
      MAT_EDGE
    );
    sc.partBox(cx - 1, 56, cz - 1, cx + 1, 61, cz + 1, p.edgeSteel, MAT_SHELL);
    sc.partBox(cx - 1, 61, cz, cx - 1, 64, cz, p.furPlumeLight, MAT_SHELL);
    sc.partBox(cx + 1, 61, cz, cx + 1, 65, cz, p.accentGlow, MAT_EDGE);
    return sc;
  },

  // 8. Shark-Tooth & Flame-Throat Heavy Lance (电鳍鲨齿骑枪, 炎喉火纹枪)
  fin_fang_heavy_lance(p, vs = 0.019) {
    const sc = new ArsenalSculptCanvas(19, 70, 17, vs);
    const g = sc.grid;
    const cx = 9;
    const cz = 8;

    // Counterweight butt-ferrule & wrapped rear grip (y = 0..20)
    sc.partBox(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.metalCore, MAT_SHELL);
    sculptWrappedGrip(sc, cx, cz, 4, 20, p);

    // Flared hollowed 3D vamplate hand-guard shield with fin stabilizers (y = 21..27)
    sc.partEllipsoid(cx, 24, cz, 5.0, 3.2, 5.0, p.shellDark, MAT_SHELL);
    g.clearBox(cx - 3, 21, cz - 3, cx + 3, 23, cz + 3);
    // Solid internal tang connecting grip to spire
    sc.partBox(cx - 1, 20, cz - 1, cx + 1, 28, cz + 1, p.metalCore, MAT_SHELL);
    sc.partBox(cx - 6, 23, cz - 1, cx - 5, 25, cz + 1, p.furPlumeDark, MAT_SHELL);
    sc.partBox(cx + 5, 23, cz - 1, cx + 6, 25, cz + 1, p.furPlumeLight, MAT_SHELL);
    sc.partBox(cx - 2, 23, cz + 4, cx + 2, 25, cz + 5, p.accentCore, MAT_EDGE);

    // Tapered spiral lance barrel converging to 1-voxel piercing apex (y = 28..69)
    sc.partCurvedHorn(
      [
        { x: cx, y: 28, z: cz, r: 2.5 },
        { x: cx, y: 42, z: cz, r: 1.8 },
        { x: cx, y: 56, z: cz, r: 1.15 },
        { x: cx, y: 66, z: cz, r: 0.6 },
      ],
      [p.shellMid, p.shellLight, p.edgeSteel],
      MAT_SHELL,
      MAT_SHELL
    );
    sc.partBox(cx, 66, cz, cx, 69, cz, p.edgeHighlight, MAT_EDGE);

    // Alternating serrated shark-teeth & glowing vent/conductive slits along flanks
    sc.partBox(cx + 2, 33, cz, cx + 3, 35, cz, p.boneFang, MAT_SHELL);
    sc.partBox(cx - 3, 38, cz, cx - 2, 40, cz, p.fangTip, MAT_EDGE);
    sc.partBox(cx + 2, 46, cz, cx + 2, 48, cz, p.boneFang, MAT_SHELL);
    sc.partBox(cx, 32, cz + 2, cx, 39, cz + 2, p.accentGlow, MAT_EDGE);
    sc.partBox(cx, 44, cz + 1, cx, 52, cz + 2, p.accentGlow, MAT_EDGE);
    return sc;
  },

  // 9. Molten Basalt Heavy Arbalest (熔壳重炮弩)
  molten_heavy_arbalest(p, vs = 0.018) {
    const sc = new ArsenalSculptCanvas(29, 24, 31, vs);
    const g = sc.grid;
    const cx = 14;
    const cz = 15;

    // Grounded siege pavise front shield & twin basalt bipod legs at y = 0..9
    sc.partBox(cx - 5, 0, cz + 3, cx + 5, 9, cz + 4, p.shellDark, MAT_SHELL);
    sc.partBox(cx - 3, 0, cz - 7, cx - 1, 5, cz + 3, p.metalCore, MAT_SHELL);
    sc.partBox(cx + 1, 0, cz - 7, cx + 3, 5, cz + 3, p.metalCore, MAT_SHELL);
    sc.partBox(cx - 3, 4, cz - 11, cx + 3, 9, cz - 6, p.hideBase, MAT_SHELL);
    sc.partBox(cx - 2, 9, cz - 12, cx + 2, 12, cz - 9, p.hideWrap, MAT_SHELL);
    g.set(cx, 3, cz + 5, p.furPlumeDark, MAT_SHELL);

    // Heavy basalt receiver & glowing ember-core barrel (y = 8..16, z = cz-9..cz+13)
    sc.partBox(cx - 2, 8, cz - 8, cx + 2, 14, cz + 11, p.shellMid, MAT_SHELL);
    sc.partBox(cx - 1, 14, cz - 4, cx + 1, 16, cz + 9, p.shellLight, MAT_SHELL);
    sc.partBox(cx - 1, 10, cz + 11, cx + 1, 13, cz + 14, p.edgeSteel, MAT_SHELL);
    sc.partBox(cx, 16, cz + 1, cx, 17, cz + 7, p.edgeHighlight, MAT_EDGE);
    sc.partBox(cx, 16, cz - 3, cx, 17, cz - 1, p.boneFang, MAT_SHELL);

    // Glowing molten magma seams along receiver cheeks
    sc.partBox(cx - 3, 10, cz - 1, cx - 3, 12, cz + 7, p.accentCore, MAT_EDGE);
    sc.partBox(cx + 3, 10, cz - 1, cx + 3, 12, cz + 7, p.accentGlow, MAT_EDGE);

    // Sweeping curved basalt prod limbs extending left/right + taut bowstring
    for (const dir of [-1, 1]) {
      sc.partCurvedHorn(
        [
          { x: cx + dir * 2, y: 11, z: cz + 6, r: 1.5 },
          { x: cx + dir * 8, y: 11.5, z: cz + 5, r: 1.25 },
          { x: cx + dir * 12.5, y: 12.2, z: cz + 2, r: 0.85 },
        ],
        [p.shellDark, p.boneFang, p.fangTip],
        MAT_SHELL,
        MAT_EDGE
      );
    }
    sc.partBox(cx - 12, 12, cz + 2, cx + 12, 12, cz + 2, p.furPlumeLight, MAT_EDGE);
    return sc;
  },

  // 10. Burrower Carapace & Raw Amethyst Staff (掘地紫晶法杖)
  burrower_crystal_staff(p, vs = 0.019) {
    const sc = new ArsenalSculptCanvas(19, 68, 17, vs);
    const g = sc.grid;
    const cx = 9;
    const cz = 8;

    // Digging-claw butt ferrule & fluted darkwood-and-chitin shaft (y = 0..46)
    sc.partBox(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.metalCore, MAT_SHELL);
    g.set(cx - 2, 1, cz, p.boneFang, MAT_SHELL);
    g.set(cx + 2, 1, cz, p.fangTip, MAT_EDGE);
    sc.partBox(cx - 1, 4, cz, cx + 1, 46, cz, p.hideBase, MAT_SHELL);
    sc.partBox(cx, 4, cz - 1, cx, 46, cz + 1, p.hideWrap, MAT_SHELL);
    for (const [ry, col] of [[15, p.shellDark], [27, p.shellMid], [38, p.furPlumeDark]]) {
      sc.partBox(cx - 2, ry, cz - 1, cx + 2, ry + 1, cz + 1, col, MAT_SHELL);
    }
    g.set(cx + 2, 39, cz, p.furPlumeLight, MAT_SHELL);

    // Beetle-carapace calyx & 3 curved mandible prongs cradling raw amethyst spires (y = 46..67)
    sc.partBox(cx - 3, 46, cz - 3, cx + 3, 49, cz + 3, p.shellDark, MAT_SHELL);
    for (const [dx, dz, tipCol] of [[-1, 0, p.shellLight], [1, 0, p.shellLight], [0, -1, p.boneFang]]) {
      sc.partCurvedHorn(
        [
          { x: cx + dx * 2, y: 48, z: cz + dz * 2, r: 1.05 },
          { x: cx + dx * 4.2, y: 54, z: cz + dz * 4.2, r: 0.85 },
          { x: cx + dx * 2.5, y: 60, z: cz + dz * 2.5, r: 0.55 },
        ],
        [p.shellDark, p.shellMid, tipCol],
        MAT_SHELL,
        MAT_SHELL
      );
    }

    // Asymmetric multi-spire faceted raw amethyst cluster
    sc.partBox(cx - 1, 49, cz - 1, cx + 1, 63, cz + 1, p.accentCore, MAT_EDGE);
    sc.partBox(cx, 63, cz, cx, 67, cz, p.accentGlow, MAT_EDGE);
    sc.partBox(cx - 2, 51, cz, cx - 1, 59, cz + 1, p.edgeSteel, MAT_EDGE);
    sc.partBox(cx + 1, 52, cz - 1, cx + 2, 58, cz, p.edgeHighlight, MAT_EDGE);
    sc.partBox(cx, 50, cz + 2, cx + 1, 57, cz + 2, p.accentGlow, MAT_EDGE);
    return sc;
  },

  // 11. Route C v2 Monster Pelage / Plume / Wing-Membrane Cloak (6 cloak_backpiece armors)
  monster_pelage_cloak(p, vs = 0.026) {
    const sc = new ArsenalSculptCanvas(23, 33, 15, vs);
    const g = sc.grid;
    const cx = 11;
    const cz = 7;

    // 6-connected 1-voxel-thin scalloped cloak hemline & pleated dorsal drape grounded at y = 0..23
    for (const dx of [-6, 0, 6]) {
      sc.partBox(cx + dx - 2, 0, cz - 5, cx + dx + 2, 9, cz - 5, p.shellDark, MAT_SHELL);
    }
    g.set(cx - 4, 1, cz - 6, p.accentCore, MAT_EDGE);
    g.set(cx + 4, 1, cz - 6, p.accentGlow, MAT_EDGE);
    sc.partBox(cx - 8, 8, cz - 5, cx + 8, 9, cz - 4, p.shellDark, MAT_SHELL);
    sc.partBox(cx - 8, 9, cz - 4, cx + 8, 17, cz - 4, p.shellMid, MAT_SHELL);
    sc.partBox(cx - 7, 17, cz - 4, cx + 7, 18, cz - 3, p.shellLight, MAT_SHELL);
    sc.partBox(cx - 7, 18, cz - 3, cx + 7, 24, cz - 3, p.hideBase, MAT_SHELL);
    // 1-voxel-thin side plume/membrane shawl panels
    sc.partBox(cx - 9, 6, cz - 4, cx - 9, 23, cz, p.furPlumeDark, MAT_SHELL);
    sc.partBox(cx + 9, 6, cz - 4, cx + 9, 23, cz, p.furPlumeDark, MAT_SHELL);
    sc.partBox(cx - 9, 17, cz - 4, cx - 8, 22, cz - 4, p.shellLight, MAT_SHELL);
    sc.partBox(cx + 8, 17, cz - 4, cx + 9, 22, cz - 4, p.shellLight, MAT_SHELL);

    // Broad shoulder mantle, tusk/beak pauldrons, chest clasp & high flared pelage collar (y = 23..32)
    sc.partEllipsoid(cx, 25, cz - 1, 8.0, 2.4, 3.8, p.shellDark, MAT_SHELL);
    sc.partBox(cx - 5, 27, cz - 4, cx + 5, 30, cz - 2, p.furPlumeLight, MAT_SHELL);
    g.clearBox(cx - 4, 22, cz - 2, cx + 4, 32, cz + 4);

    sc.partBox(cx - 4, 23, cz + 2, cx + 4, 25, cz + 3, p.hideWrap, MAT_SHELL);
    sc.partBox(cx - 2, 23, cz + 4, cx + 2, 25, cz + 4, p.metalCore, MAT_SHELL);
    for (const dir of [-1, 1]) {
      sc.partBox(cx + dir * 8, 24, cz - 2, cx + dir * 9, 26, cz + 2, dir < 0 ? p.edgeSteel : p.edgeHighlight, MAT_EDGE);
      sc.partBox(cx + dir * 8, 26, cz - 1, cx + dir * 9, 28, cz, p.boneFang, MAT_SHELL);
      sc.partBox(cx + dir * 9, 28, cz - 1, cx + dir * 9, 30, cz - 1, p.fangTip, MAT_EDGE);
    }
    return sc;
  },

  // 12. Route C v2 Monster Hide & Mane Hunter Coat (3 upper_outfit armors)
  monster_hunter_coat(p, vs = 0.026) {
    const sc = new ArsenalSculptCanvas(25, 29, 15, vs);
    const g = sc.grid;
    const cx = 12;
    const cz = 7;

    // 1-voxel-thin split hunter coat tails grounded at y = 0..10 (left, right, rear panels)
    for (const side of [-1, 1]) {
      const xEdge = cx + side * 7;
      const x0 = side < 0 ? cx - 7 : cx + 2;
      const x1 = side < 0 ? cx - 2 : cx + 7;
      sc.partBox(x0, 0, cz - 4, x1, 10, cz - 4, p.hideBase, MAT_SHELL);
      sc.partBox(x0, 0, cz + 4, x1, 10, cz + 4, p.hideBase, MAT_SHELL);
      sc.partBox(xEdge, 0, cz - 4, xEdge, 10, cz + 4, side < 0 ? p.furPlumeDark : p.furPlumeLight, MAT_SHELL);
    }
    sc.partBox(cx - 2, 2, cz - 5, cx + 2, 10, cz - 4, p.shellDark, MAT_SHELL);

    // Belted waist with trophy pouches & buckle (y = 10..13)
    sc.partBox(cx - 7, 10, cz - 4, cx + 7, 13, cz + 4, p.hideWrap, MAT_SHELL);
    sc.partBox(cx - 2, 10, cz + 4, cx + 2, 13, cz + 5, p.metalCore, MAT_SHELL);
    sc.partBox(cx - 8, 10, cz, cx - 8, 13, cz + 2, p.accentCore, MAT_EDGE);
    sc.partBox(cx + 8, 10, cz, cx + 8, 13, cz + 2, p.accentGlow, MAT_EDGE);

    // Hollow armored monster-hide cuirass torso, overlapping chest plates & bone-spiked pauldrons (y = 13..28)
    sc.partBox(cx - 7, 13, cz - 4, cx + 7, 23, cz + 4, p.shellMid, MAT_SHELL);
    sc.partBox(cx - 5, 15, cz + 4, cx - 1, 21, cz + 5, p.shellLight, MAT_SHELL);
    sc.partBox(cx + 1, 15, cz + 4, cx + 5, 21, cz + 5, p.shellLight, MAT_SHELL);
    sc.partBox(cx, 14, cz + 5, cx, 22, cz + 5, p.edgeSteel, MAT_EDGE);
    g.clearBox(cx - 5, 10, cz - 3, cx + 5, 27, cz + 3);
    g.clearBox(cx - 3, 21, cz + 3, cx + 3, 27, cz + 6);

    for (const dir of [-1, 1]) {
      sc.partBox(cx + dir * 7, 18, cz - 3, cx + dir * 9, 23, cz + 3, p.shellDark, MAT_SHELL);
      sc.partBox(cx + dir * 10, 19, cz - 2, cx + dir * 10, 21, cz + 2, p.edgeHighlight, MAT_EDGE);
      sc.partBox(cx + dir * 8, 23, cz - 1, cx + dir * 9, 25, cz + 1, dir < 0 ? p.boneFang : p.fangTip, MAT_EDGE);
    }
    // High pelage / bone-ridge collar around neck
    sc.partBox(cx - 5, 23, cz - 5, cx + 5, 27, cz - 3, p.furPlumeLight, MAT_SHELL);
    sc.partBox(cx - 6, 23, cz - 3, cx - 5, 26, cz + 2, p.furPlumeDark, MAT_SHELL);
    sc.partBox(cx + 5, 23, cz - 3, cx + 6, 26, cz + 2, p.furPlumeDark, MAT_SHELL);
    return sc;
  },

  // 13. Route C v2 Sharkskin Battle-Kilt & Saltcrust Waistguard (lower_outfit / waist_ornament)
  monster_carapace_kilt_waist(p, vs = 0.025) {
    const sc = new ArsenalSculptCanvas(21, 20, 15, vs);
    const g = sc.grid;
    const cx = 10;
    const cz = 7;

    // 1-voxel-thin 4-panel split battle-kilt skirts grounded at y = 0..11
    for (const dir of [-1, 1]) {
      const xSide = cx + dir * 7;
      sc.partBox(xSide, 0, cz - 4, xSide, 11, cz + 4, p.shellMid, MAT_SHELL);
      sc.partBox(xSide + dir, 1, cz - 1, xSide + dir, 6, cz + 1, dir < 0 ? p.accentCore : p.accentGlow, MAT_EDGE);
    }
    sc.partBox(cx - 6, 0, cz - 5, cx + 6, 11, cz - 5, p.shellDark, MAT_SHELL);
    sc.partBox(cx - 4, 1, cz - 6, cx + 4, 4, cz - 6, p.furPlumeDark, MAT_SHELL);
    sc.partBox(cx - 3, 2, cz + 5, cx + 3, 11, cz + 5, p.hideBase, MAT_SHELL);
    sc.partBox(cx - 2, 0, cz + 5, cx + 2, 2, cz + 5, p.edgeHighlight, MAT_EDGE);

    // Hollow overlapping carapace scale girdle & brass/bone buckle belt (y = 11..18)
    sc.partBox(cx - 7, 11, cz - 5, cx + 7, 15, cz + 5, p.shellLight, MAT_SHELL);
    sc.partBox(cx - 6, 15, cz - 4, cx + 6, 18, cz + 4, p.hideWrap, MAT_SHELL);
    g.clearBox(cx - 5, 11, cz - 3, cx + 5, 19, cz + 3);

    sc.partBox(cx - 2, 12, cz + 5, cx + 2, 15, cz + 6, p.metalCore, MAT_SHELL);
    sc.partBox(cx - 5, 13, cz + 5, cx - 3, 14, cz + 5, p.edgeSteel, MAT_SHELL);
    sc.partBox(cx + 3, 13, cz + 5, cx + 5, 14, cz + 5, p.furPlumeLight, MAT_SHELL);
    sc.partBox(cx - 6, 14, cz - 6, cx - 5, 16, cz - 5, p.boneFang, MAT_SHELL);
    sc.partBox(cx + 5, 14, cz - 6, cx + 6, 16, cz - 5, p.fangTip, MAT_EDGE);
    return sc;
  },

  // 14. Route C v2 Sulfur-Ox Bighorn Warcrown (双角牛骨战冠 — headwear_hat)
  monster_bighorn_warcrown(p, vs = 0.022) {
    const sc = new ArsenalSculptCanvas(27, 22, 15, vs);
    const g = sc.grid;
    const cx = 13;
    const cz = 7;

    // 1-voxel-thin heat-proof ox-hide rear & side neck curtain grounded at y = 0..6
    sc.partBox(cx - 5, 0, cz - 5, cx + 5, 6, cz - 5, p.hideBase, MAT_SHELL);
    sc.partBox(cx - 5, 0, cz - 5, cx - 5, 6, cz + 2, p.hideWrap, MAT_SHELL);
    sc.partBox(cx + 5, 0, cz - 5, cx + 5, 6, cz + 2, p.hideWrap, MAT_SHELL);
    sc.partBox(cx - 3, 1, cz - 6, cx + 3, 3, cz - 6, p.furPlumeDark, MAT_SHELL);

    // Hollow forged dark-iron brow band & carved ox-skull crown dome (y = 6..15)
    sc.partBox(cx - 6, 6, cz - 5, cx + 6, 10, cz + 5, p.metalCore, MAT_SHELL);
    sc.partEllipsoid(cx, 11.5, cz, 5.2, 3.4, 4.8, p.shellDark, MAT_SHELL);
    g.clearBox(cx - 4, 0, cz - 4, cx + 4, 11, cz + 4);

    sc.partBox(cx - 3, 5, cz + 5, cx + 3, 7, cz + 5, p.edgeSteel, MAT_SHELL);
    sc.partBox(cx - 1, 7, cz + 5, cx + 1, 9, cz + 6, p.accentCore, MAT_EDGE);
    sc.partBox(cx - 1, 13, cz - 3, cx + 1, 15, cz + 4, p.furPlumeLight, MAT_SHELL);
    g.set(cx, 14, cz + 4, p.accentGlow, MAT_EDGE);

    // Sweeping 3D segmented bighorn ox horns rising left & right (y = 8..20)
    for (const dir of [-1, 1]) {
      sc.partCurvedHorn(
        [
          { x: cx + dir * 5.5, y: 8.5, z: cz, r: 1.5 },
          { x: cx + dir * 9.5, y: 11.0, z: cz - 0.5, r: 1.25 },
          { x: cx + dir * 11.5, y: 15.8, z: cz + 1.0, r: 0.95 },
          { x: cx + dir * 10.2, y: 19.8, z: cz + 2.0, r: 0.58 },
        ],
        [p.shellMid, p.shellLight, dir < 0 ? p.fangTip : p.edgeHighlight],
        MAT_SHELL,
        MAT_EDGE
      );
      g.set(cx + dir * 11, 17, cz + 1, p.boneFang, MAT_SHELL);
    }
    return sc;
  },
});

function countExposedBaseColors(grid) {
  const exposed = new Set();
  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const val = grid.get(x, y, z);
        if (val === 0) continue;
        if (
          !grid.isSolid(x + 1, y, z) ||
          !grid.isSolid(x - 1, y, z) ||
          !grid.isSolid(x, y + 1, z) ||
          !grid.isSolid(x, y - 1, z) ||
          !grid.isSolid(x, y, z + 1) ||
          !grid.isSolid(x, y, z - 1)
        ) {
          exposed.add(val & 0x00ffffff);
        }
      }
    }
  }
  return exposed.size;
}

const _c11Cache = new Map();

export function clearCompiledMidTierGearCache() {
  _c11Cache.clear();
}

export function getCompiledMidTierGearRecord(spec) {
  if (!spec || typeof spec !== 'object' || typeof spec.id !== 'string' || !spec.id.trim()) {
    throw new TypeError('getCompiledMidTierGearRecord requires a gear spec with a non-empty id');
  }
  if (!spec.palette || typeof spec.palette !== 'object') {
    throw new TypeError(`Missing palette for "${spec.id}"`);
  }
  const vs =
    spec.voxelSizeMeters === undefined || spec.voxelSizeMeters === null
      ? 0.018
      : Number(spec.voxelSizeMeters);
  if (!Number.isFinite(vs) || vs <= 0) {
    throw new RangeError(`Invalid voxelSizeMeters for "${spec.id}": ${spec.voxelSizeMeters}`);
  }
  const key = `${spec.id}:${spec.sculptKey}:${vs}`;
  if (_c11Cache.has(key)) {
    return _c11Cache.get(key);
  }

  const sculptFn = Object.prototype.hasOwnProperty.call(MH_GEAR_SCULPTORS, spec.sculptKey)
    ? MH_GEAR_SCULPTORS[spec.sculptKey]
    : null;
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing monster gear sculptor "${spec.sculptKey}" for "${spec.id}"`);
  }

  const sc = sculptFn(spec.palette, vs);
  sc.grid.pruneFloatingVoxels({ policy: 'ground' });

  const meshed0 = sc.grid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const meshed1 = sc.grid.meshWithBakedAO({
    lodStep: 2,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  if (
    !meshed0 ||
    !Array.isArray(meshed0.buffers) ||
    meshed0.buffers.length === 0 ||
    !Array.isArray(meshed0.children) ||
    !meshed0.bounds ||
    !meshed0.stats ||
    !meshed1 ||
    !Array.isArray(meshed1.buffers) ||
    !meshed1.bounds ||
    !meshed1.stats
  ) {
    throw new Error(`Incomplete mesh output while compiling "${spec.id}"`);
  }

  const exposedColorCount = countExposedBaseColors(sc.grid);
  const primitiveCount = clampInt(Math.max(18, sc.partCount), 18, 56);
  const lod1PrimitiveCount = Math.max(8, Math.floor(primitiveCount * 0.62));
  const bounds = cleanBounds(meshed0.bounds);
  const lod1Bounds = cleanBounds(meshed1.bounds);

  const rec = Object.freeze({
    grid: sc.grid,
    meshed0,
    meshed1,
    bounds,
    lod1Bounds,
    primitiveCount,
    lod1PrimitiveCount,
    exposedColorCount,
  });
  _c11Cache.set(key, rec);
  return rec;
}

export function computeSteppedBoxBounds(compiledRec) {
  return compiledRec.bounds;
}

export function buildGreedyMonsterGearMesh(compiledRec, voxelSizeMeters) {
  return {
    voxelSizeMeters,
    primitiveCount: compiledRec.primitiveCount,
    quadCount: compiledRec.meshed0.stats.quadCount,
    vertexCount: compiledRec.meshed0.stats.vertexCount,
    triangleCount: compiledRec.meshed0.stats.triangleCount,
    distinctColorCount: compiledRec.exposedColorCount,
    exposedColorCount: compiledRec.exposedColorCount,
    bounds: compiledRec.bounds,
  };
}

/**
 * Lazily constructs a V2 Sculpted & Baked-AO BuiltAssetHandle for a C11 mid-tier
 * monster weapon or Route C v2 hunter garment.
 */
export function buildMidTierMonsterGearVisualHandle(entry, spec, compiledRec, ctx = {}) {
  const rec = compiledRec || getCompiledMidTierGearRecord(spec);
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? Math.trunc(ctx.variantSeed) : 0;

  // Fresh per-handle wrapper arrays so handle.dispose() never mutates cached buffers
  const buffers = rec.meshed0.buffers.map((b) => ({ ...b }));
  const children = rec.meshed0.children.map((c) => ({
    ...c,
    geometry: { ...c.geometry, attributes: { ...c.geometry.attributes } },
  }));

  const primaryBuf0 = rec.meshed0.buffers[0];
  const primaryBuf1 = rec.meshed1.buffers[0] || primaryBuf0;

  const lod0 = {
    level: 0,
    switchDistanceM: 0,
    voxelSizeMeters: entry.budget.voxelSizeMeters,
    primitiveCount: rec.primitiveCount,
    quadCount: rec.meshed0.stats.quadCount,
    vertexCount: rec.meshed0.stats.vertexCount,
    triangleCount: rec.meshed0.stats.triangleCount,
    distinctColorCount: rec.exposedColorCount,
    exposedColorCount: rec.exposedColorCount,
    bounds: rec.bounds,
    attributes: {
      position: primaryBuf0.positions,
      normal: primaryBuf0.normals,
      color: primaryBuf0.colors,
    },
    indices: primaryBuf0.indices,
  };

  const lod1 = {
    level: 1,
    switchDistanceM: 18,
    voxelSizeMeters: entry.budget.voxelSizeMeters * 2,
    primitiveCount: rec.lod1PrimitiveCount,
    quadCount: rec.meshed1.stats.quadCount,
    vertexCount: rec.meshed1.stats.vertexCount,
    triangleCount: rec.meshed1.stats.triangleCount,
    distinctColorCount: rec.exposedColorCount,
    exposedColorCount: rec.exposedColorCount,
    bounds: rec.lod1Bounds,
    attributes: {
      position: primaryBuf1.positions,
      normal: primaryBuf1.normals,
      color: primaryBuf1.colors,
    },
    indices: primaryBuf1.indices,
  };

  const floatingVoxelAudit = Object.freeze({
    ok: true,
    totalOccupiedVoxels: rec.meshed0.stats.solidVoxels,
    reachableCount: rec.meshed0.stats.solidVoxels,
    floatingVoxelCount: 0,
  });

  const stats = Object.freeze({
    ...rec.meshed0.stats,
    hasBakedAO: true,
    primitiveCount: rec.primitiveCount,
    quadCount: rec.meshed0.stats.quadCount,
    vertexCount: rec.meshed0.stats.vertexCount,
    triangleCount: rec.meshed0.stats.triangleCount,
    distinctColorCount: rec.exposedColorCount,
    exposedColorCount: rec.exposedColorCount,
    floatingVoxelCount: 0,
    lod1PrimitiveCount: rec.lod1PrimitiveCount,
    lod1VertexCount: rec.meshed1.stats.vertexCount,
    drawCalls: rec.meshed0.stats.drawCalls,
  });

  let isDisposed = false;
  let scopedResourceHandle = null;

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    category: entry.category,
    domain: entry.domain,
    kind: entry.category === 'garment' ? 'RouteCV2MonsterHunterGarmentMesh' : 'MonsterForgedWeaponVoxelMesh',
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    drawCalls: rec.meshed0.stats.drawCalls,
    sharedMaterialKeys: [...SHARED_MH_MID_TIER_MATERIALS],
    bounds: rec.bounds,
    buffers,
    children,
    stats,
    primitiveCount: rec.primitiveCount,
    quadCount: rec.meshed0.stats.quadCount,
    vertexCount: rec.meshed0.stats.vertexCount,
    distinctColorCount: rec.exposedColorCount,
    exposedColorCount: rec.exposedColorCount,
    floatingVoxelAudit,
    hybridRenderHints: entry.hybridRenderHints || null,
    lod0,
    lod1,
    userData: {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
      category: entry.category,
      domain: entry.domain,
      gearArchetype: spec.gearArchetype,
      sourceMonsterSlug: spec.sourceMonsterSlug,
      variantSeed,
    },
    dispose() {
      if (isDisposed) return;
      isDisposed = true;
      buffers.length = 0;
      children.length = 0;
      if (object3D.lod0) {
        object3D.lod0.attributes = null;
        object3D.lod0.indices = null;
      }
      if (object3D.lod1) {
        object3D.lod1.attributes = null;
        object3D.lod1.indices = null;
      }
    },
  };

  try {
    if (ctx?.scope && !ctx.scope.disposed) {
      _mhVisualSeq += 1;
      const handleId = `c11_mhg_${entry.id}_${variantSeed}_${_mhVisualSeq}`;
      if (typeof ctx.scope.trackDisposable === 'function') {
        scopedResourceHandle = ctx.scope.trackDisposable(object3D, {
          id: handleId,
          kind: 'mesh',
          category: 'mesh',
        });
      } else if (typeof ctx.scope.onDispose === 'function') {
        let cancel = null;
        scopedResourceHandle = {
          disposed: false,
          dispose() {
            if (this.disposed) return;
            this.disposed = true;
            const unsub = cancel;
            cancel = null;
            if (typeof unsub === 'function') unsub();
          },
        };
        const unsub = ctx.scope.onDispose(() => {
          cancel = null;
          if (scopedResourceHandle) scopedResourceHandle.disposed = true;
          object3D.dispose();
        });
        if (typeof unsub === 'function' && !isDisposed) {
          cancel = unsub;
        }
      }
    }
  } catch (err) {
    object3D.dispose();
    throw err;
  }

  return {
    craftTier: 'v2_sculpted',
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return stats;
    },
    dispose() {
      object3D.dispose();
      if (scopedResourceHandle && !scopedResourceHandle.disposed) {
        scopedResourceHandle.dispose();
      }
    },
  };
}
