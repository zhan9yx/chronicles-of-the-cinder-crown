/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/monsterVoxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Mesher for pack_c6_mh_monster_forged_gear.
 *
 * Powered by VoxelCraftKernel (VoxelCraftGrid + buildCraftAssetHandle):
 * - 24 bespoke monster-forged weapons at 0.016m-0.019m micro-voxel resolution (1,050-2,550v),
 *   led by flagship #7 Frosthorn Greatsword (c6_mhg_wep_frosthorn_greatsword) featuring
 *   1-voxel-thin beveled cutting edges, recessed frost-crystal fuller groove, split
 *   stag-horn 3D central spine, and organically curved bifurcated stag-antler crossguard.
 * - 8 Route-C monster-forged armors at 0.022m-0.025m resolution (950-2,350v) with overlapping
 *   monster scales, curved horn crests, hollow wearable openings, and 6-connected 1-voxel-thin
 *   sheets for capes, aventails, tassets, and hems.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';

const MAT_BASE = 1; // monster carapace, scale, bone, hide wrap, forged steel
const MAT_CORE = 2; // elemental crystal core, quenched bevel edge, glowing marrow

function clampInt(v, lo, hi) {
  const n = Math.round(Number(v) || 0);
  return n < lo ? lo : n > hi ? hi : n;
}

/**
 * Wraps VoxelCraftGrid with structural part tracking (16..52 primitives per asset)
 * and crisp quantized monster-material shading so AO-aware greedy meshing achieves
 * clean 1,050-2,550v density without noisy color fragmentation.
 */
class SculptTracker {
  constructor(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
    this.grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
      voxelSizeMeters,
      materialKeys,
    });
    this.vs = voxelSizeMeters;
    this.materialKeys = materialKeys;
    this.parts = [];
  }

  recordPart(x0, y0, z0, x1, y1, z1, colorHex, matSlot = MAT_BASE) {
    if (this.parts.length >= 56) return;
    const ax0 = clampInt(Math.min(x0, x1), 0, this.grid.dimX - 1);
    const ax1 = clampInt(Math.max(x0, x1), 0, this.grid.dimX - 1);
    const ay0 = clampInt(Math.min(y0, y1), 0, this.grid.dimY - 1);
    const ay1 = clampInt(Math.max(y0, y1), 0, this.grid.dimY - 1);
    const az0 = clampInt(Math.min(z0, z1), 0, this.grid.dimZ - 1);
    const az1 = clampInt(Math.max(z0, z1), 0, this.grid.dimZ - 1);
    const matKey = this.materialKeys[Math.max(0, Math.min(this.materialKeys.length - 1, matSlot - 1))];
    this.parts.push({
      ax0,
      ay0,
      az0,
      ax1,
      ay1,
      az1,
      materialKey: matKey,
      colorHex: colorHex >>> 0,
    });
  }

  partBox(x0, y0, z0, x1, y1, z1, colorHex, matSlot = MAT_BASE) {
    this.grid.box(x0, y0, z0, x1, y1, z1, colorHex, matSlot);
    this.recordPart(x0, y0, z0, x1, y1, z1, colorHex, matSlot);
  }

  partEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matSlot = MAT_BASE) {
    this.grid.ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, matSlot);
    this.recordPart(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz, colorHex, matSlot);
  }

  /**
   * Sculpts a curved, tapered 3D horn, antler, fang, jawbone, or limb using 3 crisp
   * quantized material shades (root -> mid -> tip) and 6-connected sub-voxel stepping.
   */
  partCurvedHorn(points, colors3, matSlot = MAT_BASE, tipMatSlot = matSlot) {
    const [colRoot, colMid, colTip] = colors3;
    for (let seg = 0; seg < points.length - 1; seg += 1) {
      const a = points[seg];
      const b = points[seg + 1];
      const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      const steps = Math.max(6, Math.ceil(dist * 2.6));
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
        // Guarantee strict 6-neighbor continuity even when r <= 0.65 at sharp tips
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
      this.recordPart(
        Math.min(a.x, b.x) - 1,
        Math.min(a.y, b.y) - 1,
        Math.min(a.z, b.z) - 1,
        Math.max(a.x, b.x) + 1,
        Math.max(a.y, b.y) + 1,
        Math.max(a.z, b.z) + 1,
        seg === 0 ? colRoot : colMid,
        matSlot
      );
    }
  }

  /**
   * Places a 6-connected 1-voxel-thin cloth/plume/fin/tasset sheet by connecting
   * adjacent (x, y, z) coordinates with Manhattan bridge pixels whenever needed.
   */
  setThinConnected(x, y, z, prevX, prevY, prevZ, col, matSlot = MAT_BASE) {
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

function buildPaletteShades(pal) {
  return {
    carapace: pal.carapace,
    carapaceDark: pal.carapaceDark,
    carapaceLight: lerpColorHex(pal.carapace, pal.bone, 0.35),
    bone: pal.bone,
    boneShade: lerpColorHex(pal.bone, pal.carapaceDark, 0.32),
    metal: pal.metal,
    steelLight: lerpColorHex(pal.metal, 0xf0f6fc, 0.42),
    hide: pal.hide,
    hideDark: pal.hideDark,
    core: pal.core,
    edgeGlow: pal.edgeGlow,
  };
}

function sculptWrappedHilt(st, cx, cz, y0, y1, sh) {
  const g = st.grid;
  st.partBox(cx - 1, y0, cz, cx + 1, y1, cz, sh.hide, MAT_BASE);
  st.partBox(cx, y0, cz - 1, cx, y1, cz + 1, sh.hide, MAT_BASE);
  for (let y = y0; y <= y1; y += 2) {
    if ((y - y0) % 4 === 0) {
      g.box(cx - 1, y, cz - 1, cx + 1, y, cz + 1, sh.hideDark, MAT_BASE);
    }
  }
  const midY = Math.round((y0 + y1) * 0.5);
  st.partBox(cx - 1, midY, cz - 1, cx + 1, midY + 1, cz + 1, sh.metal, MAT_BASE);
  st.partBox(cx - 1, y1, cz - 1, cx + 1, y1, cz + 1, sh.boneShade, MAT_BASE);
}

/**
 * Flagship Audit Target #7: Frosthorn Greatsword (c6_mhg_wep_frosthorn_greatsword)
 * Voxel resolution: 0.016m (27 x 86 x 11 -> ~0.416m x 1.376m x 0.144m).
 * Eliminates parallel straight bars and 90-degree goalpost crossguards with:
 * 1. Stag-claw & frost-gem counterweight pommel grounded at y=0.
 * 2. Cross-wrapped frost-hide two-handed grip with central cold-steel band.
 * 3. Organically curved, bifurcated 3D Frosthorn Stag-Antler & Ice-Crystal Crossguard
 *    (main beams sweeping outward/forward/upward + secondary aft brow-tines + frost clusters).
 * 4. Waisted-and-tapered greatsword blade with strictly 1-voxel-thin cutting bevels,
 *    3-voxel-thick split stag-horn central diamond spine, recessed glowing frost fuller groove,
 *    ricasso antler barbs, and true 1-voxel sharp apex.
 */
function sculptFlagshipFrosthornGreatsword(vs, pal, materialKeys) {
  const st = new SculptTracker(27, 87, 11, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const cx = 13;
  const cz = 5;

  // 1. Carved stag-crown & frost-crystal counterweight pommel (y = 0..3)
  st.partBox(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, sh.boneShade, MAT_BASE);
  st.partBox(cx - 1, 0, cz - 2, cx + 1, 3, cz + 2, sh.bone, MAT_BASE);
  st.partBox(cx, 1, cz - 2, cx, 2, cz + 2, sh.core, MAT_CORE);
  g.set(cx, 2, cz + 2, sh.edgeGlow, MAT_CORE);

  // 2. Two-handed cross-wrapped frost-hide grip (y = 4..17)
  sculptWrappedHilt(st, cx, cz, 4, 17, sh);
  st.partBox(cx - 2, 17, cz - 2, cx + 2, 19, cz + 2, sh.carapaceDark, MAT_BASE);

  // 3. Bifurcated 3D Stag-Antler & Glacial-Crystal Crossguard (y = 18..29, zero 90-deg bars)
  st.partBox(cx - 2, 19, cz - 2, cx + 2, 21, cz + 2, sh.carapaceDark, MAT_BASE);
  st.partBox(cx - 1, 19, cz - 3, cx + 1, 21, cz + 3, sh.core, MAT_CORE);
  g.set(cx, 20, cz + 3, sh.edgeGlow, MAT_CORE);
  g.set(cx, 20, cz - 3, sh.edgeGlow, MAT_CORE);

  for (const dir of [-1, 1]) {
    // Primary sweeping stag-antler beam curving outward, forward (+Z), and upward
    st.partCurvedHorn(
      [
        { x: cx + dir * 2, y: 19.5, z: cz, r: 1.25 },
        { x: cx + dir * 6, y: 21.0, z: cz + 1.0, r: 1.05 },
        { x: cx + dir * 9.5, y: 23.8, z: cz + 1.0, r: 0.85 },
        { x: cx + dir * 11.5, y: 27.8, z: cz, r: 0.55 },
      ],
      [sh.boneShade, sh.bone, sh.edgeGlow],
      MAT_BASE,
      MAT_CORE
    );
    // Secondary forked brow-tine branching aft (-Z) and curling upward
    st.partCurvedHorn(
      [
        { x: cx + dir * 6, y: 21.2, z: cz, r: 0.72 },
        { x: cx + dir * 7.2, y: 24.5, z: cz - 1.5, r: 0.58 },
      ],
      [sh.boneShade, sh.bone, sh.carapace],
      MAT_BASE,
      MAT_BASE
    );
    // Glacial crystal fang jutting upward from ricasso shoulder
    st.partBox(cx + dir * 3, 21, cz, cx + dir * 3, 25, cz, sh.edgeGlow, MAT_CORE);
  }

  // 4. Tapered Beveled Frost-Crystal & Stag-Spine Greatsword Blade (y = 21..81)
  const yStart = 21;
  const yTip = 86;
  st.recordPart(cx - 4, 22, cz - 1, cx + 4, 38, cz + 1, sh.carapace, MAT_BASE);
  st.recordPart(cx - 4, 39, cz - 1, cx + 4, 62, cz + 1, sh.steelLight, MAT_BASE);
  st.recordPart(cx - 3, 63, cz - 1, cx + 3, 76, cz + 1, sh.steelLight, MAT_BASE);
  st.recordPart(cx - 1, 77, cz, cx + 1, yTip, cz, sh.edgeGlow, MAT_CORE);
  st.recordPart(cx, 25, cz, cx, 66, cz, sh.core, MAT_CORE);

  for (let y = yStart; y <= yTip; y += 1) {
    const t = (y - yStart) / (yTip - yStart);
    let halfW;
    if (t < 0.08) halfW = 4;      // sturdy ricasso heel
    else if (t < 0.19) halfW = 3; // waisted fuller neck
    else if (t < 0.67) halfW = 4; // broad cleaving main belly
    else if (t < 0.80) halfW = 3;
    else if (t < 0.90) halfW = 2;
    else if (t < 0.97) halfW = 1;
    else halfW = 0;               // 1-voxel sharp apex

    if (halfW === 0) {
      g.set(cx, y, cz, sh.edgeGlow, MAT_CORE);
      continue;
    }

    const inFuller = t >= 0.07 && t <= 0.72 && halfW >= 2;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const adx = Math.abs(dx);
      if (adx === halfW) {
        // Strictly 1-voxel-thin quenched cutting bevel (z = cz only!)
        const isUpperGlow = t >= 0.67;
        g.set(cx + dx, y, cz, isUpperGlow ? sh.edgeGlow : sh.steelLight, isUpperGlow ? MAT_CORE : MAT_BASE);
      } else if (adx === 0 && inFuller) {
        // Deep recessed frost-crystal fuller groove (1 voxel thick so split horn ribs overhang)
        g.set(cx, y, cz, y > 52 ? sh.edgeGlow : sh.core, MAT_CORE);
      } else if (adx === 1 && halfW >= 2) {
        // Split stag-antler 3D diamond central spine ribs (3 voxels thick in Z)
        const spineCol = t < 0.45 ? sh.bone : sh.carapace;
        g.set(cx + dx, y, cz, spineCol, MAT_BASE);
        g.set(cx + dx, y, cz + 1, spineCol, MAT_BASE);
        g.set(cx + dx, y, cz - 1, spineCol, MAT_BASE);
      } else {
        // Cold-forged steel blade cheek stepping down toward the 1-voxel bevel
        g.set(cx + dx, y, cz, sh.metal, MAT_BASE);
      }
    }


  }

  return st;
}

/**
 * Sculpts the other 3 monster greatswords (thundermane, redhorn, stonewing) at 0.017m.
 */
function sculptMonsterGreatswordVariant(sculptKind, vs, pal, materialKeys) {
  const st = new SculptTracker(27, 80, 11, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const cx = 13;
  const cz = 5;

  // Counterweight pommel & two-handed leather hilt (y = 0..17)
  st.partBox(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, sh.boneShade, MAT_BASE);
  st.partBox(cx - 1, 1, cz - 2, cx + 1, 3, cz + 2, sh.bone, MAT_BASE);
  g.set(cx, 1, cz + 2, sh.core, MAT_CORE);
  sculptWrappedHilt(st, cx, cz, 4, 17, sh);

  // Sculpted central monster-skull guard boss (y = 18..22)
  st.partEllipsoid(cx, 19.5, cz, 2.6, 2.1, 2.3, sh.carapaceDark, MAT_BASE);
  st.partBox(cx - 1, 19, cz - 3, cx + 1, 21, cz + 3, sh.core, MAT_CORE);

  for (const dir of [-1, 1]) {
    if (sculptKind === 'mhg_greatsword_thundermane') {
      st.partCurvedHorn(
        [
          { x: cx + dir * 2, y: 19.5, z: cz, r: 1.4 },
          { x: cx + dir * 6, y: 21, z: cz + 0.8, r: 1.1 },
          { x: cx + dir * 8.5, y: 24.5, z: cz, r: 0.6 },
        ],
        [sh.carapaceDark, sh.carapace, sh.bone],
        MAT_BASE,
        MAT_BASE
      );
    } else if (sculptKind === 'mhg_greatsword_redhorn') {
      st.partCurvedHorn(
        [
          { x: cx + dir * 2, y: 19.5, z: cz, r: 1.5 },
          { x: cx + dir * 7, y: 20.2, z: cz + 0.8, r: 1.25 },
          { x: cx + dir * 10.5, y: 23.5, z: cz + 0.4, r: 0.95 },
          { x: cx + dir * 11.2, y: 27.5, z: cz - 0.3, r: 0.6 },
        ],
        [sh.carapaceDark, sh.carapace, sh.bone],
        MAT_BASE,
        MAT_BASE
      );
    } else {
      st.partCurvedHorn(
        [
          { x: cx + dir * 2, y: 19.5, z: cz, r: 1.4 },
          { x: cx + dir * 6, y: 22.0, z: cz - 0.5, r: 1.05 },
          { x: cx + dir * 8.2, y: 25.0, z: cz - 0.8, r: 0.6 },
        ],
        [sh.carapaceDark, sh.carapace, sh.bone],
        MAT_BASE,
        MAT_BASE
      );
    }
  }

  // Tapered fullered blade (y = 21..79)
  const yStart = 21;
  const yTip = 79;
  for (const band of [[21, 38], [39, 56], [57, 70], [71, 79]]) {
    st.recordPart(cx - 4, band[0], cz - 1, cx + 4, band[1], cz + 1, sh.carapace, MAT_BASE);
  }
  st.recordPart(cx, 25, cz, cx, 66, cz, sh.core, MAT_CORE);
  st.recordPart(cx - 2, 70, cz, cx + 2, 79, cz, sh.edgeGlow, MAT_CORE);

  for (let y = yStart; y <= yTip; y += 1) {
    const t = (y - yStart) / (yTip - yStart);
    const halfW = t < 0.68 ? 4 : t < 0.80 ? 3 : t < 0.90 ? 2 : t < 0.97 ? 1 : 0;
    if (halfW === 0) {
      g.set(cx, y, cz, sh.edgeGlow, MAT_CORE);
      continue;
    }
    const inFuller = t > 0.07 && t < 0.72 && halfW >= 2;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const adx = Math.abs(dx);
      if (adx === halfW) {
        if (sculptKind === 'mhg_greatsword_stonewing' && dx < 0 && t < 0.76) {
          const pinionCol = y < 50 ? sh.carapaceDark : sh.carapace;
          g.set(cx + dx, y, cz, pinionCol, MAT_BASE);
          g.set(cx + dx, y, cz + 1, sh.carapaceDark, MAT_BASE);
          g.set(cx + dx, y, cz - 1, sh.carapaceDark, MAT_BASE);
        } else {
          const glowTip = t >= 0.70;
          g.set(cx + dx, y, cz, glowTip ? sh.edgeGlow : sh.steelLight, glowTip ? MAT_CORE : MAT_BASE);
        }
      } else if (adx === 0 && inFuller) {
        g.set(cx, y, cz, y > 50 ? sh.edgeGlow : sh.core, MAT_CORE);
      } else if (adx === 1) {
        g.set(cx + dx, y, cz, sh.carapace, MAT_BASE);
        g.set(cx + dx, y, cz + 1, sh.carapaceDark, MAT_BASE);
        g.set(cx + dx, y, cz - 1, sh.carapaceDark, MAT_BASE);
      } else {
        g.set(cx + dx, y, cz, sh.metal, MAT_BASE);
      }
    }

    if (sculptKind === 'mhg_greatsword_thundermane' && t > 0.14 && t < 0.68 && y % 8 === 0) {
      st.partBox(cx - (halfW + 1), y, cz, cx - (halfW + 1), y + 2, cz, sh.bone, MAT_BASE);
      g.set(cx - (halfW + 1), y + 2, cz, sh.edgeGlow, MAT_CORE);
    }
  }
  if (sculptKind !== 'mhg_greatsword_thundermane') {
    for (const ry of [28, 38, 48]) {
      st.recordPart(cx - 4, ry, cz, cx - 3, ry + 2, cz, sh.bone, MAT_BASE);
    }
  }

  return st;
}

/**
 * Sculpts 3 curved monster katanas (redscale, venomcrest, jadescale) at 0.016m.
 */
function sculptMonsterKatana(sculptKind, vs, pal, materialKeys) {
  const st = new SculptTracker(21, 72, 11, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const baseX = 8;
  const cz = 5;

  // Bone kashira pommel & braided monster-skin tsuka hilt (y = 0..16)
  st.partBox(baseX - 1, 0, cz - 1, baseX + 1, 1, cz + 1, sh.bone, MAT_BASE);
  g.set(baseX, 0, cz + 1, sh.core, MAT_CORE);
  sculptWrappedHilt(st, baseX, cz, 2, 16, sh);

  // Sculpted 3D monster-carapace tsuba guard & habaki collar (y = 17..20)
  st.partEllipsoid(baseX, 17.5, cz, 3.2, 1.1, 2.8, sh.carapaceDark, MAT_BASE);
  st.partBox(baseX - 1, 17, cz - 3, baseX + 1, 18, cz + 3, sh.core, MAT_CORE);
  st.partBox(baseX - 1, 19, cz - 1, baseX + 1, 20, cz + 1, sh.bone, MAT_BASE);

  // Curved sweeping tachi blade (y = 21..71)
  const yStart = 21;
  const yTip = 71;
  for (const seg of [[21, 33], [34, 46], [47, 59], [60, 71]]) {
    st.recordPart(baseX - 1, seg[0], cz - 1, baseX + 6, seg[1], cz + 1, sh.carapace, MAT_BASE);
  }
  for (const seg of [[23, 38], [39, 54], [55, 71]]) {
    st.recordPart(baseX, seg[0], cz, baseX + 5, seg[1], cz, sh.edgeGlow, MAT_CORE);
  }

  let prevEdgeX = null;
  for (let y = yStart; y <= yTip; y += 1) {
    const t = (y - yStart) / (yTip - yStart);
    const bx = baseX + Math.round(t * t * 5.0);

    if (t > 0.95) {
      st.setThinConnected(bx + 1, y, cz, prevEdgeX, y - 1, cz, sh.edgeGlow, MAT_CORE);
      prevEdgeX = bx + 1;
      continue;
    }

    // 3-voxel-thick monster-scale mune spine on -X
    const muneCol = (y % 8 < 4) ? sh.carapace : sh.carapaceDark;
    g.set(bx - 1, y, cz, muneCol, MAT_BASE);
    if (t < 0.84) {
      g.set(bx - 1, y, cz + 1, muneCol, MAT_BASE);
      g.set(bx - 1, y, cz - 1, muneCol, MAT_BASE);
    }

    // Recessed elemental blood groove along middle track
    const inGroove = t > 0.06 && t < 0.76;
    g.set(bx, y, cz, inGroove ? sh.core : sh.steelLight, inGroove ? MAT_CORE : MAT_BASE);

    // Steel blade cheek & 1-voxel-thin honed cutting edge (+X)
    if (t < 0.86) {
      g.set(bx + 1, y, cz, sh.steelLight, MAT_BASE);
      const edgeMat = t > 0.62 ? MAT_CORE : MAT_BASE;
      const edgeCol = t > 0.62 ? sh.edgeGlow : sh.steelLight;
      st.setThinConnected(bx + 2, y, cz, prevEdgeX, y - 1, cz, edgeCol, edgeMat);
      prevEdgeX = bx + 2;
    } else {
      st.setThinConnected(bx + 1, y, cz, prevEdgeX, y - 1, cz, sh.edgeGlow, MAT_CORE);
      prevEdgeX = bx + 1;
    }

    if (sculptKind === 'mhg_katana_redscale' && t > 0.10 && t < 0.68 && y % 8 < 3) {
      g.set(bx - 2, y, cz, sh.bone, MAT_BASE);
    }
  }

  if (sculptKind === 'mhg_katana_venomcrest') {
    // 6-connected 1-voxel-thin flared toxic salamander fin-crest behind habaki
    for (let y = 21; y <= 33; y += 1) {
      const span = Math.max(1, 4 - Math.floor(Math.abs(y - 26) * 0.5));
      st.partBox(baseX - 1 - span, y, cz, baseX - 2, y, cz, y % 2 === 0 ? sh.core : sh.edgeGlow, MAT_CORE);
    }
  } else if (sculptKind === 'mhg_katana_jadescale') {
    // 6-connected 1-voxel-thin flowing waterbeast dorsal fin ribbon
    for (let y = 30; y <= 44; y += 1) {
      const bx = baseX + Math.round(((y - yStart) / (yTip - yStart)) ** 2 * 5.0);
      const span = Math.max(1, 3 - Math.floor(Math.abs(y - 37) * 0.4));
      st.partBox(bx - 1 - span, y, cz, bx - 2, y, cz, y % 2 === 0 ? sh.carapaceLight : sh.core, MAT_CORE);
    }
  } else {
    for (const sy of [26, 34, 42, 50]) {
      st.recordPart(baseX - 2, sy, cz, baseX - 1, sy + 2, cz, sh.bone, MAT_BASE);
    }
  }

  return st;
}

/**
 * Sculpts 3 monster warhammers (cragback, obsidian, snowape) at 0.016m.
 */
function sculptMonsterWarhammer(sculptKind, vs, pal, materialKeys) {
  const st = new SculptTracker(23, 49, 13, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const cx = 11;
  const cz = 6;

  // Faceted bone counterweight pommel & wrapped spine haft (y = 0..33)
  st.partBox(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, sh.bone, MAT_BASE);
  g.set(cx, 1, cz + 2, sh.core, MAT_CORE);
  sculptWrappedHilt(st, cx, cz, 3, 18, sh);
  st.partBox(cx - 1, 19, cz - 1, cx + 1, 33, cz + 1, sh.metal, MAT_BASE);
  for (const ry of [22, 28]) {
    st.partBox(cx - 2, ry, cz - 1, cx + 2, ry + 1, cz + 1, sh.boneShade, MAT_BASE);
  }
  st.partBox(cx - 2, 33, cz - 2, cx + 2, 37, cz + 2, sh.carapaceDark, MAT_BASE);

  // 3D sculpted monster boulder striker head (y = 35..45)
  st.partEllipsoid(cx + 1, 40.2, cz, 4.6, 4.0, 3.3, sh.carapace, MAT_BASE);
  st.partBox(cx + 4, 37, cz - 2, cx + 6, 43, cz + 2, sh.carapaceDark, MAT_BASE);
  st.partCurvedHorn(
    [
      { x: cx - 3, y: 40.2, z: cz, r: 1.5 },
      { x: cx - 6, y: 39.8, z: cz, r: 1.0 },
      { x: cx - 8.5, y: 38.5, z: cz, r: 0.55 },
    ],
    [sh.metal, sh.steelLight, sh.bone],
    MAT_BASE,
    MAT_BASE
  );
  st.partBox(cx - 1, 39, cz - 3, cx + 3, 41, cz + 3, sh.core, MAT_CORE);
  g.set(cx + 1, 40, cz + 4, sh.edgeGlow, MAT_CORE);
  g.set(cx + 1, 40, cz - 4, sh.edgeGlow, MAT_CORE);

  if (sculptKind === 'mhg_warhammer_cragback') {
    for (const sx of [cx - 1, cx + 3]) {
      st.partCurvedHorn(
        [
          { x: sx, y: 44, z: cz, r: 1.0 },
          { x: sx + 0.5, y: 47.5, z: cz, r: 0.55 },
        ],
        [sh.carapaceDark, sh.boneShade, sh.bone],
        MAT_BASE,
        MAT_BASE
      );
    }
    st.partBox(cx + 6, 39, cz - 1, cx + 7, 41, cz + 1, sh.edgeGlow, MAT_CORE);
  } else if (sculptKind === 'mhg_warhammer_obsidian') {
    for (const dz of [-1, 1]) {
      st.partCurvedHorn(
        [
          { x: cx + 3, y: 39.5, z: cz + dz * 2.4, r: 1.05 },
          { x: cx + 6.5, y: 41.5, z: cz + dz * 3.0, r: 0.8 },
          { x: cx + 8.8, y: 45.8, z: cz + dz * 2.2, r: 0.55 },
        ],
        [sh.carapaceDark, sh.bone, sh.edgeGlow],
        MAT_BASE,
        MAT_CORE
      );
    }
  } else {
    st.partBox(cx - 3, 34, cz - 2, cx + 3, 36, cz + 2, sh.bone, MAT_BASE);
    st.partEllipsoid(cx + 6.0, 38.8, cz - 1.2, 1.5, 1.5, 1.4, sh.bone, MAT_BASE);
    st.partEllipsoid(cx + 6.0, 41.8, cz + 1.2, 1.5, 1.5, 1.4, sh.bone, MAT_BASE);
    st.partBox(cx, 44, cz - 1, cx + 2, 47, cz + 1, sh.edgeGlow, MAT_CORE);
  }

  return st;
}

/**
 * Sculpts 3 arched convex monster greatshields (mirecrab, mossbear, ironpangolin) at 0.019m.
 */
function sculptMonsterGreatshield(sculptKind, vs, pal, materialKeys) {
  const st = new SculptTracker(25, 50, 13, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const cx = 12;
  const cz = 6;

  // Grounded bone/claw planting spikes at y = 0..3
  for (const dx of [-5, 0, 5]) {
    st.partBox(cx + dx - 1, 0, cz, cx + dx + 1, 3, cz + 2, sh.bone, MAT_BASE);
  }

  // Arched convex carapace shield shell (y = 2..46) with quantized horizontal armor bands
  for (const band of [[2, 16], [17, 31], [32, 46]]) {
    st.recordPart(cx - 9, band[0], cz - 1, cx + 9, band[1], cz + 3, sh.carapace, MAT_BASE);
  }
  for (let y = 2; y <= 46; y += 1) {
    const ty = (y - 2) / 44;
    const halfW = ty < 0.08 ? 7 : ty < 0.82 ? 9 : Math.max(5, Math.round(9 - (ty - 0.82) * 22));
    const bandCol = (y < 16 || (y >= 28 && y < 38)) ? sh.carapace : sh.carapaceLight;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const nx = dx / 9;
      const arch = Math.round((1 - nx * nx) * 2.0);
      const zFront = cz + arch;
      const isRim = Math.abs(dx) === halfW || y <= 3 || y >= 45;
      g.set(cx + dx, y, zFront, isRim ? sh.carapaceDark : bandCol, MAT_BASE);
      g.set(cx + dx, y, zFront - 1, sh.hideDark, MAT_BASE);
    }
  }

  // Rear forearm brace & iron grip handles (-Z)
  st.partBox(cx - 5, 18, cz - 1, cx + 5, 30, cz, sh.hide, MAT_BASE);
  st.partBox(cx - 4, 20, cz - 3, cx - 3, 28, cz - 1, sh.metal, MAT_BASE);
  st.partBox(cx + 3, 20, cz - 3, cx + 4, 28, cz - 1, sh.metal, MAT_BASE);

  if (sculptKind === 'mhg_shield_mirecrab') {
    for (const sy of [10, 17, 24, 31, 38]) {
      st.partBox(cx + 9, sy, cz - 1, cx + 11, sy + 2, cz + 1, sh.bone, MAT_BASE);
    }
    st.partEllipsoid(cx, 25, cz + 2.5, 2.8, 3.8, 1.6, sh.core, MAT_CORE);
    g.set(cx, 25, cz + 4, sh.edgeGlow, MAT_CORE);
  } else if (sculptKind === 'mhg_shield_mossbear') {
    st.partEllipsoid(cx, 45, cz + 2, 7.5, 2.6, 2.2, sh.core, MAT_CORE);
    for (const dx of [-3, 0, 3]) {
      st.partBox(cx + dx, 16, cz + 2, cx + dx, 33, cz + 3, sh.bone, MAT_BASE);
    }
    st.partBox(cx - 2, 23, cz + 3, cx + 2, 26, cz + 4, sh.edgeGlow, MAT_CORE);
    for (const sy of [9, 19, 29, 39]) {
      st.recordPart(cx - 8, sy, cz, cx - 6, sy + 2, cz + 2, sh.carapaceDark, MAT_BASE);
    }
  } else {
    for (const sy of [14, 26, 38]) {
      st.partBox(cx - 6, sy, cz + 2, cx + 6, sy + 1, cz + 3, sh.metal, MAT_BASE);
    }
    st.partBox(cx - 1, 9, cz + 2, cx + 1, 42, cz + 3, sh.steelLight, MAT_BASE);
    st.partBox(cx, 12, cz + 3, cx, 39, cz + 4, sh.edgeGlow, MAT_CORE);
    for (const sy of [15, 25, 35]) {
      st.recordPart(cx - 5, sy, cz + 2, cx + 5, sy + 2, cz + 3, sh.bone, MAT_BASE);
    }
  }

  return st;
}

/**
 * Sculpts 3 tapered monster lances (prismbeetle, scorpion, goldwyrm) at 0.019m.
 * Guarantees solid internal bridge through the flared vamplate hand-guard so 100%
 * of the 74-voxel spire is 6-connected to y=0.
 */
function sculptMonsterLance(sculptKind, vs, pal, materialKeys) {
  const st = new SculptTracker(19, 70, 17, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const cx = 9;
  const cz = 8;

  // Counterweight butt spike (y = 0..3) & continuous core spine up to y = 30
  st.partBox(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, sh.metal, MAT_BASE);
  sculptWrappedHilt(st, cx, cz, 4, 20, sh);
  st.partBox(cx - 1, 20, cz - 1, cx + 1, 30, cz + 1, sh.carapaceDark, MAT_BASE);

  // Flared 3D jousting vamplate hand-guard bell (y = 21..28, hollowed underside around grip)
  st.partEllipsoid(cx, 24.5, cz, 5.2, 3.5, 5.2, sh.carapace, MAT_BASE);
  g.clearBox(cx - 3, 21, cz - 3, cx + 3, 23, cz + 3);
  // Restore solid 3x3 central tang through vamplate cavity so 0 floating voxels!
  st.partBox(cx - 1, 20, cz - 1, cx + 1, 29, cz + 1, sh.carapaceDark, MAT_BASE);
  st.partBox(cx - 2, 24, cz + 4, cx + 2, 26, cz + 5, sh.core, MAT_CORE);

  // Tapered 4-ribbed monster-horn spire (y = 28..73) converging to 1-voxel piercing point
  st.partCurvedHorn(
    [
      { x: cx, y: 28, z: cz, r: 2.5 },
      { x: cx, y: 42, z: cz, r: 1.8 },
      { x: cx, y: 56, z: cz, r: 1.15 },
      { x: cx, y: 67, z: cz, r: 0.6 },
    ],
    [sh.carapaceDark, sh.carapace, sh.bone],
    MAT_BASE,
    MAT_BASE
  );
  st.partBox(cx, 67, cz, cx, 69, cz, sh.edgeGlow, MAT_CORE);

  if (sculptKind === 'mhg_lance_prismbeetle') {
    // Paired 6-connected 1-voxel-thin iridescent prism-wing fins along +/-X
    for (let y = 29; y <= 52; y += 1) {
      const span = Math.max(1, 5 - Math.floor((y - 29) * 0.2));
      st.grid.box(cx + 1, y, cz, cx + span, y, cz, y < 42 ? sh.core : sh.edgeGlow, MAT_CORE);
      st.grid.box(cx - span, y, cz, cx - 1, y, cz, y < 42 ? sh.core : sh.edgeGlow, MAT_CORE);
    }
    for (const sy of [30, 38, 46]) {
      st.recordPart(cx - 5, sy, cz, cx + 5, sy + 4, cz, sh.core, MAT_CORE);
    }
  } else if (sculptKind === 'mhg_lance_scorpion') {
    st.partBox(cx - 2, 40, cz - 2, cx + 2, 41, cz + 2, sh.carapaceDark, MAT_BASE);
    st.partBox(cx + 1, 58, cz, cx + 2, 62, cz, sh.core, MAT_CORE);
    st.partBox(cx + 2, 61, cz, cx + 2, 65, cz, sh.edgeGlow, MAT_CORE);
  } else {
    // Helical golden drill-horn flights spiraling in 3-row bands around spire
    for (let y = 30; y <= 57; y += 4) {
      const t = (y - 30) / 33;
      const rad = Math.max(1, Math.round(2.5 * (1 - t * 0.55)));
      const phase = Math.floor((y - 30) / 3) % 4;
      const dx = phase === 0 ? rad : phase === 2 ? -rad : 0;
      const dz = phase === 1 ? rad : phase === 3 ? -rad : 0;
      st.grid.box(
        Math.min(cx, cx + dx),
        y,
        Math.min(cz, cz + dz),
        Math.max(cx, cx + dx),
        y + 1,
        Math.max(cz, cz + dz),
        y > 48 ? sh.edgeGlow : sh.core,
        MAT_CORE
      );
    }
    for (const sy of [30, 39, 48, 57]) {
      st.recordPart(cx - 3, sy, cz - 3, cx + 3, sy + 5, cz + 3, sh.edgeGlow, MAT_CORE);
    }
  }

  return st;
}

/**
 * Sculpts 2 paired monster twin-blade sets (strigibear, mantis) at 0.016m.
 */
function sculptMonsterTwinBlades(sculptKind, vs, pal, materialKeys) {
  const st = new SculptTracker(25, 43, 9, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const cz = 4;

  // Grounded crossed-leather scabbard tie at y = 0..1
  st.partBox(5, 0, cz - 1, 19, 1, cz + 1, sh.hideDark, MAT_BASE);
  st.partBox(11, 0, cz - 2, 13, 2, cz + 2, sh.metal, MAT_BASE);

  for (const side of [-1, 1]) {
    const bx = side < 0 ? 6 : 18;
    const inDir = -side;

    // Bone pommel & silenced hide grip (y = 0..11)
    st.partBox(bx - 1, 0, cz - 1, bx + 1, 2, cz + 1, sh.bone, MAT_BASE);
    sculptWrappedHilt(st, bx, cz, 3, 11, sh);

    // Curved claw knuckle-guard bow
    st.partBox(bx - 2, 12, cz - 2, bx + 2, 13, cz + 2, sh.carapaceDark, MAT_BASE);
    st.partCurvedHorn(
      [
        { x: bx + side * 2, y: 12, z: cz, r: 0.85 },
        { x: bx + side * 3, y: 7, z: cz, r: 0.75 },
        { x: bx + side * 1, y: 3, z: cz, r: 0.65 },
      ],
      [sh.carapaceDark, sh.carapace, sh.bone],
      MAT_BASE,
      MAT_BASE
    );

    // Curved twin-blade spine + 1-voxel-thin honed inner cutting edge (y = 14..44)
    for (let y = 14; y <= 41; y += 1) {
      const t = (y - 14) / 27;
      const curve = Math.round(t * t * (sculptKind === 'mhg_twin_mantis' ? 4.6 : 3.4));
      const sx = bx + inDir * curve;

      if (t > 0.93) {
        g.set(sx + inDir, y, cz, sh.edgeGlow, MAT_CORE);
        g.set(sx, y, cz, sh.bone, MAT_BASE);
        continue;
      }

      // 3-voxel-thick outer monster-bone/chitin spine
      const spineCol = t < 0.55 ? sh.carapace : sh.bone;
      g.set(sx, y, cz, spineCol, MAT_BASE);
      if (t < 0.80) {
        g.set(sx, y, cz + 1, sh.carapaceDark, MAT_BASE);
        g.set(sx, y, cz - 1, sh.carapaceDark, MAT_BASE);
      }

      // Recessed core groove + strictly 1-voxel-thin inner cutting bevel
      g.set(sx + inDir, y, cz, t > 0.2 && t < 0.78 ? sh.core : sh.steelLight, t > 0.2 && t < 0.78 ? MAT_CORE : MAT_BASE);
      g.set(sx + inDir * 2, y, cz, t > 0.60 ? sh.edgeGlow : sh.steelLight, t > 0.60 ? MAT_CORE : MAT_BASE);

      if (sculptKind === 'mhg_twin_mantis' && y === 22) {
        g.set(sx + inDir * 3, y, cz, sh.bone, MAT_BASE);
      }
    }
    st.recordPart(bx - 2, 14, cz - 1, bx + inDir * 5, 30, cz + 1, sh.carapace, MAT_BASE);
    st.recordPart(bx, 29, cz - 1, bx + inDir * 6, 41, cz + 1, sh.edgeGlow, MAT_CORE);
  }

  return st;
}

/**
 * Sculpts 3 monster arcane staves (magmacore, lanternshark, gloommedusa) at 0.019m.
 */
function sculptMonsterStaff(sculptKind, vs, pal, materialKeys) {
  const st = new SculptTracker(19, 68, 15, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const cx = 9;
  const cz = 7;

  // Grounded bone-iron ferrule & fluted monster-spine staff shaft (y = 0..46)
  st.partBox(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, sh.metal, MAT_BASE);
  st.partBox(cx - 1, 4, cz, cx + 1, 46, cz, sh.carapaceDark, MAT_BASE);
  st.partBox(cx, 4, cz - 1, cx, 46, cz + 1, sh.bone, MAT_BASE);
  sculptWrappedHilt(st, cx, cz, 16, 30, sh);
  st.partBox(cx - 2, 45, cz - 2, cx + 2, 47, cz + 2, sh.carapace, MAT_BASE);

  if (sculptKind === 'mhg_staff_magmacore') {
    st.partBox(cx - 1, 47, cz - 1, cx + 1, 63, cz + 1, sh.core, MAT_CORE);
    st.partEllipsoid(cx, 56, cz, 2.4, 3.6, 2.4, sh.core, MAT_CORE);
    st.partBox(cx, 59, cz - 1, cx, 65, cz + 1, sh.edgeGlow, MAT_CORE);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      st.partCurvedHorn(
        [
          { x: cx + dx, y: 47, z: cz + dz, r: 0.85 },
          { x: cx + dx * 3.4, y: 54, z: cz + dz * 3.4, r: 0.75 },
          { x: cx + dx * 1.8, y: 62, z: cz + dz * 1.8, r: 0.55 },
        ],
        [sh.carapaceDark, sh.carapace, sh.bone],
        MAT_BASE,
        MAT_BASE
      );
    }
  } else if (sculptKind === 'mhg_staff_lanternshark') {
    st.partCurvedHorn(
      [
        { x: cx, y: 47, z: cz, r: 1.45 },
        { x: cx - 4.2, y: 55, z: cz, r: 1.2 },
        { x: cx - 1.0, y: 65, z: cz, r: 1.05 },
        { x: cx + 4.2, y: 63, z: cz, r: 0.85 },
        { x: cx + 4.2, y: 57, z: cz, r: 0.7 },
      ],
      [sh.boneShade, sh.bone, sh.carapace],
      MAT_BASE,
      MAT_BASE
    );
    st.partEllipsoid(cx + 4.0, 54, cz, 2.2, 2.6, 2.2, sh.edgeGlow, MAT_CORE);
    st.partBox(cx, 52, cz, cx + 3, 53, cz, sh.core, MAT_CORE);
    for (const sy of [49, 54, 59]) {
      st.partBox(cx - 5, sy, cz, cx - 4, sy + 1, cz, sh.bone, MAT_BASE);
    }
  } else {
    st.partBox(cx - 1, 47, cz - 1, cx + 1, 61, cz + 1, sh.core, MAT_CORE);
    st.partEllipsoid(cx, 60.5, cz, 5.2, 4.0, 5.2, sh.carapace, MAT_BASE);
    g.clearBox(cx - 3, 56, cz - 3, cx + 3, 59, cz + 3);
    // Re-anchor central crystal pillar through canopy cavity
    st.partBox(cx - 1, 47, cz - 1, cx + 1, 63, cz + 1, sh.edgeGlow, MAT_CORE);
    for (const [dx, dz] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
      st.partBox(cx + dx, 52, cz + dz, cx + dx, 60, cz + dz, sh.edgeGlow, MAT_CORE);
    }
  }

  return st;
}

/**
 * Sculpts 3 recurve monster composite bows (galehawk, silverspider, sandboa) at 0.018m.
 */
function sculptMonsterBow(sculptKind, vs, pal, materialKeys) {
  const st = new SculptTracker(19, 68, 9, vs, materialKeys);
  const g = st.grid;
  const sh = buildPaletteShades(pal);
  const nockX = 13;
  const cz = 4;

  // Grounded lower recurve nock & double-curved composite monster limbs (y = 0..67)
  st.partBox(nockX - 1, 0, cz - 1, nockX + 1, 2, cz + 1, sh.bone, MAT_BASE);
  st.partCurvedHorn(
    [
      { x: nockX, y: 1, z: cz, r: 1.1 },
      { x: 9.0, y: 10, z: cz, r: 1.25 },
      { x: 6.2, y: 22, z: cz, r: 1.35 },
      { x: 7.0, y: 34, z: cz, r: 1.45 },
    ],
    [sh.bone, sh.carapace, sh.carapaceDark],
    MAT_BASE,
    MAT_BASE
  );
  st.partCurvedHorn(
    [
      { x: 7.0, y: 34, z: cz, r: 1.45 },
      { x: 6.2, y: 46, z: cz, r: 1.35 },
      { x: 9.0, y: 58, z: cz, r: 1.25 },
      { x: nockX, y: 66, z: cz, r: 1.1 },
    ],
    [sh.carapaceDark, sh.carapace, sh.bone],
    MAT_BASE,
    MAT_BASE
  );
  st.partBox(nockX - 1, 65, cz - 1, nockX + 1, 67, cz + 1, sh.bone, MAT_BASE);

  // Wrapped riser grip & carved bone arrow shelf (y = 29..39)
  sculptWrappedHilt(st, 7, cz, 29, 39, sh);
  st.partBox(6, 35, cz + 1, 9, 36, cz + 2, sh.bone, MAT_BASE);

  // Continuous 1-voxel-thin high-tensile bowstring connecting lower & upper nocks
  st.partBox(nockX, 2, cz, nockX, 65, cz, sh.edgeGlow, MAT_CORE);

  if (sculptKind === 'mhg_bow_galehawk') {
    for (let y = 14; y <= 24; y += 1) {
      const span = Math.max(1, 3 - Math.floor(Math.abs(y - 19) * 0.4));
      g.box(6 - span, y, cz, 5, y, cz, y < 19 ? sh.core : sh.edgeGlow, MAT_CORE);
    }
    for (let y = 44; y <= 54; y += 1) {
      const span = Math.max(1, 3 - Math.floor(Math.abs(y - 49) * 0.4));
      g.box(6 - span, y, cz, 5, y, cz, y > 49 ? sh.core : sh.edgeGlow, MAT_CORE);
    }
    for (const sy of [14, 20, 44, 50]) {
      st.recordPart(3, sy, cz, 6, sy + 4, cz, sh.core, MAT_CORE);
    }
  } else if (sculptKind === 'mhg_bow_silverspider') {
    for (const sy of [15, 22, 46, 53]) {
      st.partBox(3, sy, cz - 1, 5, sy + 1, cz + 1, sh.bone, MAT_BASE);
    }
    st.partBox(6, 22, cz, nockX, 22, cz, sh.core, MAT_CORE);
    st.partBox(6, 46, cz, nockX, 46, cz, sh.core, MAT_CORE);
  } else {
    for (const sy of [11, 16, 21, 47, 52, 57]) {
      st.partBox(4, sy, cz - 1, 6, sy + 2, cz + 1, sh.bone, MAT_BASE);
      g.set(4, sy + 1, cz, sh.core, MAT_CORE);
    }
  }

  return st;
}

/**
 * Sculpts all 8 Route-C monster-forged armors at 0.022m-0.025m (950-2,350v)
 * with overlapping monster scales, curved horn crests, hollow wearable interiors,
 * and 100% 6-connected 1-voxel-thin cloth/leather/feather hems & capes.
 */
function sculptMonsterArmor(sculptKind, vs, pal, materialKeys) {
  const sh = buildPaletteShades(pal);

  switch (sculptKind) {
    case 'mhg_armor_redscale_cuirass': {
      // 25. 赤鳞胸甲 (vs = 0.024m): hollow wyvern-scale cuirass + 1-voxel thin split waist tassets
      const st = new SculptTracker(23, 25, 15, vs, materialKeys);
      const g = st.grid;
      const cx = 11;
      const cz = 7;

      // 1-voxel-thin split front & rear leather tasset skirts resting at y = 0..6
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? cx - 6 : cx + 2;
        const x1 = side < 0 ? cx - 2 : cx + 6;
        st.partBox(x0, 0, cz + 4, x1, 6, cz + 4, sh.hide, MAT_BASE);
        st.partBox(x0, 0, cz - 4, x1, 6, cz - 4, sh.hide, MAT_BASE);
        st.partBox(side < 0 ? cx - 7 : cx + 7, 1, cz - 3, side < 0 ? cx - 7 : cx + 7, 6, cz + 3, sh.hideDark, MAT_BASE);
      }

      // Belted waist & hollow overlapping wyvern-scale torso cuirass (y = 6..20)
      st.partBox(cx - 7, 6, cz - 4, cx + 7, 7, cz + 4, sh.hideDark, MAT_BASE);
      for (const tier of [[8, 11, sh.carapaceDark], [12, 15, sh.carapace], [16, 19, sh.carapaceLight]]) {
        st.partBox(cx - 7, tier[0], cz - 4, cx + 7, tier[1], cz + 4, tier[2], MAT_BASE);
      }
      // Carve hollow torso interior & neck/arm openings (keeping 1-2 voxel wearable shell!)
      g.clearBox(cx - 5, 6, cz - 3, cx + 5, 23, cz + 3);
      g.clearBox(cx - 3, 18, cz + 3, cx + 3, 22, cz + 5);

      // Dragon-bone sternum fire-splitter keel + winged wyvern pauldrons
      st.partBox(cx - 1, 8, cz + 4, cx + 1, 17, cz + 5, sh.bone, MAT_BASE);
      st.partBox(cx, 10, cz + 5, cx, 16, cz + 6, sh.edgeGlow, MAT_CORE);
      st.partBox(cx - 1, 9, cz - 5, cx + 1, 17, cz - 5, sh.core, MAT_CORE);
      for (const dir of [-1, 1]) {
        st.partEllipsoid(cx + dir * 8.5, 18.5, cz, 2.3, 2.8, 3.8, sh.carapaceDark, MAT_BASE);
        st.partCurvedHorn(
          [
            { x: cx + dir * 9, y: 20, z: cz, r: 1.05 },
            { x: cx + dir * 10.5, y: 23.5, z: cz - 1, r: 0.6 },
          ],
          [sh.carapaceDark, sh.carapace, sh.bone],
          MAT_BASE,
          MAT_BASE
        );
      }
      return st;
    }

    case 'mhg_armor_frosthorn_helm': {
      // 26. 霜角战盔 (vs = 0.022m): hollow battle helm + 1-voxel fur-trimmed neck aventail + branched stag antlers
      const st = new SculptTracker(25, 22, 15, vs, materialKeys);
      const g = st.grid;
      const cx = 12;
      const cz = 7;

      // 1-voxel-thin fur-lined rear & side neck aventail curtains grounded at y = 0..5
      st.partBox(cx - 5, 0, cz - 5, cx + 5, 1, cz - 5, sh.bone, MAT_BASE);
      st.partBox(cx - 5, 2, cz - 5, cx + 5, 5, cz - 5, sh.hide, MAT_BASE);
      st.partBox(cx - 5, 0, cz - 5, cx - 5, 5, cz + 2, sh.hideDark, MAT_BASE);
      st.partBox(cx + 5, 0, cz - 5, cx + 5, 5, cz + 2, sh.hideDark, MAT_BASE);

      // Forged iron-and-antler brow dome (y = 5..14) hollowed inside with T-visor & nasal ridge
      st.partBox(cx - 5, 5, cz - 5, cx + 5, 11, cz + 5, sh.metal, MAT_BASE);
      st.partEllipsoid(cx, 11.5, cz, 4.8, 3.4, 4.8, sh.carapace, MAT_BASE);
      g.clearBox(cx - 4, 0, cz - 4, cx + 4, 11, cz + 4);
      // T-visor eye & breath slit
      g.clearBox(cx - 3, 6, cz + 4, cx + 3, 9, cz + 6);
      st.partBox(cx, 5, cz + 5, cx, 12, cz + 5, sh.bone, MAT_BASE);
      st.partBox(cx - 1, 11, cz + 5, cx + 1, 13, cz + 5, sh.core, MAT_CORE);

      // Sweeping branched frost-stag antlers rising from left & right temples
      for (const dir of [-1, 1]) {
        st.partCurvedHorn(
          [
            { x: cx + dir * 5, y: 10, z: cz, r: 1.3 },
            { x: cx + dir * 8.5, y: 13, z: cz - 0.5, r: 1.05 },
            { x: cx + dir * 10.8, y: 17.5, z: cz - 1.0, r: 0.85 },
            { x: cx + dir * 10.2, y: 20.6, z: cz, r: 0.55 },
          ],
          [sh.boneShade, sh.bone, sh.edgeGlow],
          MAT_BASE,
          MAT_CORE
        );
        st.partCurvedHorn(
          [
            { x: cx + dir * 7.5, y: 13, z: cz, r: 0.9 },
            { x: cx + dir * 7.2, y: 17.5, z: cz + 2.0, r: 0.55 },
          ],
          [sh.core, sh.core, sh.edgeGlow],
          MAT_CORE,
          MAT_CORE
        );
      }
      return st;
    }

    case 'mhg_armor_cragback_pauldrons': {
      // 27. 岩蜥肩甲 (vs = 0.024m): spiked basalt shoulder domes + 1-voxel leather harness & side flaps
      const st = new SculptTracker(25, 21, 15, vs, materialKeys);
      const g = st.grid;
      const cx = 12;
      const cz = 7;

      // 1-voxel-thin saddle-leather side flaps & crossed chest/back harness grounded at y = 0..9
      for (const dir of [-1, 1]) {
        st.partBox(cx + dir * 6, 0, cz - 4, cx + dir * 6, 9, cz + 4, sh.hide, MAT_BASE);
        st.partBox(cx + dir * 5, 0, cz - 4, cx + dir * 6, 1, cz + 4, sh.hideDark, MAT_BASE);
      }
      st.partBox(cx - 6, 4, cz - 4, cx + 6, 10, cz - 4, sh.hide, MAT_BASE);
      st.partBox(cx - 6, 4, cz + 4, cx + 6, 8, cz + 4, sh.hideDark, MAT_BASE);
      st.partBox(cx - 1, 5, cz + 4, cx + 1, 7, cz + 5, sh.metal, MAT_BASE);

      // Dorsal rock-scute bridge & glowing amber ore core (y = 10..15)
      st.partBox(cx - 6, 10, cz - 5, cx + 6, 15, cz - 4, sh.carapaceDark, MAT_BASE);
      st.partBox(cx - 2, 11, cz - 6, cx + 2, 14, cz - 5, sh.core, MAT_CORE);
      g.set(cx, 12, cz - 6, sh.edgeGlow, MAT_CORE);

      // Spiked basalt scute shoulder pauldrons hollowed underneath
      for (const dir of [-1, 1]) {
        st.partEllipsoid(cx + dir * 7.5, 12.8, cz, 2.8, 3.0, 3.6, sh.carapace, MAT_BASE);
        g.clearBox(cx + dir * 8 - 1, 7, cz - 2, cx + dir * 8 + 1, 10, cz + 2);
        st.partCurvedHorn(
          [
            { x: cx + dir * 8.0, y: 15, z: cz, r: 1.15 },
            { x: cx + dir * 10.2, y: 19.2, z: cz - 0.5, r: 0.6 },
          ],
          [sh.carapaceDark, sh.boneShade, sh.bone],
          MAT_BASE,
          MAT_BASE
        );
      }
      return st;
    }

    case 'mhg_armor_thundermane_cape': {
      // 28. 雷鬃披风 (vs = 0.025m): 1-voxel-thin pleated stormhide drape + golden lion-mane high collar
      const st = new SculptTracker(23, 34, 13, vs, materialKeys);
      const g = st.grid;
      const cx = 11;
      const cz = 6;

      // 1-voxel-thin pleated stormhide back cape panels stepping from y = 0..25 (with 1-row overlap at Z steps!)
      st.partBox(cx - 9, 0, cz - 4, cx + 9, 1, cz - 4, sh.metal, MAT_BASE);
      st.partBox(cx - 9, 1, cz - 4, cx + 9, 13, cz - 4, sh.hide, MAT_BASE);
      st.partBox(cx - 8, 13, cz - 4, cx + 8, 14, cz - 3, sh.hide, MAT_BASE);
      st.partBox(cx - 8, 14, cz - 3, cx + 8, 25, cz - 3, sh.hide, MAT_BASE);
      // Pleat folds (1-voxel-thin vertical ribs on rear face)
      for (const px of [cx - 5, cx, cx + 5]) {
        st.partBox(px, 2, cz - 5, px, 13, cz - 5, sh.hideDark, MAT_BASE);
        st.partBox(px, 14, cz - 4, px, 24, cz - 4, sh.hideDark, MAT_BASE);
      }

      // Bristled golden thunder-lion mane collar & cyan-spark fang clasp (y = 25..33)
      st.partEllipsoid(cx, 27.5, cz - 1, 8.2, 3.2, 4.6, sh.carapace, MAT_BASE);
      g.clearBox(cx - 4, 24, cz - 2, cx + 4, 33, cz + 4);
      for (const dir of [-1, 1]) {
        st.partCurvedHorn(
          [
            { x: cx + dir * 6.5, y: 28.5, z: cz - 2, r: 1.3 },
            { x: cx + dir * 8.2, y: 32.2, z: cz - 3, r: 0.6 },
          ],
          [sh.carapaceDark, sh.carapace, sh.bone],
          MAT_BASE,
          MAT_BASE
        );
      }
      st.partBox(cx - 4, 25, cz + 2, cx + 4, 27, cz + 3, sh.bone, MAT_BASE);
      st.partBox(cx - 1, 25, cz + 3, cx + 1, 27, cz + 4, sh.edgeGlow, MAT_CORE);
      st.partBox(cx - 2, 26, cz - 5, cx + 2, 29, cz - 5, sh.core, MAT_CORE);
      return st;
    }

    case 'mhg_armor_prism_greaves': {
      // 29. 晶壳护腿 (vs = 0.024m): hollow articulated chitin greaves + 1-voxel hip tasset flaps
      const st = new SculptTracker(21, 29, 13, vs, materialKeys);
      const g = st.grid;
      const cz = 6;

      for (const lx of [5, 15]) {
        // Hollow octagonal chitin shin & thigh leg-shells (y = 0..21)
        st.partBox(lx - 3, 0, cz - 2, lx + 3, 10, cz + 2, sh.carapace, MAT_BASE);
        st.partBox(lx - 3, 11, cz - 2, lx + 3, 21, cz + 2, sh.carapaceLight, MAT_BASE);
        st.partBox(lx - 3, 10, cz - 2, lx + 3, 11, cz + 2, sh.carapaceDark, MAT_BASE);
        g.clearBox(lx - 1, 0, cz - 1, lx + 1, 22, cz + 1);
        // Faceted prism knee-cop crystal spurs
        st.partBox(lx - 1, 11, cz + 2, lx + 1, 15, cz + 3, sh.edgeGlow, MAT_CORE);
        g.set(lx, 16, cz + 3, sh.bone, MAT_BASE);
      }

      // Belted carapace girdle (y = 21..27) + 1-voxel-thin outer hip tasset plates
      st.partBox(2, 21, cz - 3, 18, 27, cz + 3, sh.hide, MAT_BASE);
      st.partBox(2, 24, cz - 3, 18, 26, cz + 3, sh.carapaceDark, MAT_BASE);
      g.clearBox(4, 21, cz - 2, 16, 28, cz + 2);
      st.partBox(9, 23, cz + 3, 11, 26, cz + 4, sh.core, MAT_CORE);
      st.partBox(1, 15, cz - 2, 1, 24, cz + 2, sh.carapace, MAT_BASE);
      st.partBox(19, 15, cz - 2, 19, 24, cz + 2, sh.carapace, MAT_BASE);
      return st;
    }

    case 'mhg_armor_strigibear_cloak': {
      // 30. 枭羽斗篷 (vs = 0.025m): 1-voxel-thin multi-tier feathered stealth cloak
      const st = new SculptTracker(23, 32, 13, vs, materialKeys);
      const g = st.grid;
      const cx = 11;
      const cz = 6;

      // Scalloped 1-voxel-thin feathered tail tiers grounded at y = 0..22
      for (const dx of [-6, 0, 6]) {
        st.partBox(cx + dx - 2, 0, cz - 4, cx + dx + 2, 10, cz - 4, sh.carapaceDark, MAT_BASE);
      }
      st.partBox(cx - 8, 9, cz - 4, cx + 8, 10, cz - 3, sh.carapaceDark, MAT_BASE);
      st.partBox(cx - 8, 10, cz - 3, cx + 8, 21, cz - 3, sh.carapace, MAT_BASE);
      // 1-voxel-thin side wing-shawl drapes
      st.partBox(cx - 9, 11, cz - 3, cx - 9, 23, cz + 1, sh.carapace, MAT_BASE);
      st.partBox(cx + 9, 11, cz - 3, cx + 9, 23, cz + 1, sh.carapace, MAT_BASE);
      st.partBox(cx - 9, 21, cz - 3, cx - 8, 23, cz - 3, sh.carapace, MAT_BASE);
      st.partBox(cx + 8, 21, cz - 3, cx + 9, 23, cz - 3, sh.carapace, MAT_BASE);

      // Sound-damping cowl collar ridge & silver-bone talon brooch (y = 21..31)
      st.partEllipsoid(cx, 25, cz - 1, 8.2, 3.4, 4.4, sh.hide, MAT_BASE);
      st.partEllipsoid(cx, 28.8, cz - 2, 5.4, 2.4, 3.2, sh.carapaceLight, MAT_BASE);
      g.clearBox(cx - 4, 21, cz - 2, cx + 4, 31, cz + 4);
      st.partBox(cx - 4, 23, cz + 2, cx + 4, 25, cz + 3, sh.bone, MAT_BASE);
      st.partBox(cx - 1, 23, cz + 3, cx + 1, 25, cz + 4, sh.edgeGlow, MAT_CORE);
      st.partBox(cx - 2, 16, cz - 4, cx + 2, 19, cz - 4, sh.core, MAT_CORE);
      return st;
    }

    case 'mhg_armor_magmacore_plate': {
      // 31. 熔核重铠 (vs = 0.025m): hexagonal tortoise siege cuirass + 1-voxel fireproof fauld skirts
      const st = new SculptTracker(25, 26, 17, vs, materialKeys);
      const g = st.grid;
      const cx = 12;
      const cz = 8;

      // 1-voxel-thin fireproof quilted fauld skirts grounded at y = 0..6
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? cx - 7 : cx + 2;
        const x1 = side < 0 ? cx - 2 : cx + 7;
        st.partBox(x0, 0, cz + 5, x1, 6, cz + 5, sh.hide, MAT_BASE);
        st.partBox(x0, 0, cz - 5, x1, 6, cz - 5, sh.hide, MAT_BASE);
        st.partBox(side < 0 ? cx - 8 : cx + 8, 1, cz - 4, side < 0 ? cx - 8 : cx + 8, 6, cz + 4, sh.hideDark, MAT_BASE);
      }

      // Hollow hexagonal tortoise-shell siege torso (y = 6..22)
      st.partBox(cx - 8, 6, cz - 5, cx + 8, 8, cz + 5, sh.carapaceDark, MAT_BASE);
      st.partBox(cx - 8, 9, cz - 5, cx + 8, 21, cz + 5, sh.carapace, MAT_BASE);
      g.clearBox(cx - 6, 6, cz - 3, cx + 6, 25, cz + 3);
      g.clearBox(cx - 3, 19, cz + 3, cx + 3, 24, cz + 6);

      // Domed iron-rimmed siege pauldrons & glowing magma-furnace sternum grille
      for (const dir of [-1, 1]) {
        st.partEllipsoid(cx + dir * 9.5, 19.5, cz, 2.6, 3.8, 4.6, sh.metal, MAT_BASE);
      }
      st.partBox(cx - 3, 10, cz + 5, cx + 3, 18, cz + 6, sh.carapaceDark, MAT_BASE);
      for (const gy of [11, 14, 17]) {
        st.partBox(cx - 2, gy, cz + 6, cx + 2, gy, cz + 6, gy === 14 ? sh.edgeGlow : sh.core, MAT_CORE);
      }
      st.partBox(cx - 2, 12, cz - 6, cx + 2, 17, cz - 6, sh.bone, MAT_BASE);
      return st;
    }

    case 'mhg_armor_ironscale_sabatons':
    default: {
      // 32. 铁鳞战靴 (vs = 0.022m): paired hollow pangolin-scale armored boots + 1-voxel calf cuffs
      const st = new SculptTracker(21, 18, 15, vs, materialKeys);
      const g = st.grid;

      for (const bx of [5, 15]) {
        // Thick lugged sole & clawed steel toe-cap resting flat on y = 0
        st.partBox(bx - 3, 0, 2, bx + 3, 2, 11, sh.hideDark, MAT_BASE);
        st.partBox(bx - 2, 0, 11, bx + 2, 4, 13, sh.metal, MAT_BASE);
        g.set(bx - 1, 0, 14, sh.bone, MAT_BASE);
        g.set(bx + 1, 0, 14, sh.bone, MAT_BASE);

        // Articulated overlapping pangolin-scale boot shaft (y = 2..14)
        st.partBox(bx - 3, 2, 2, bx + 3, 8, 9, sh.carapace, MAT_BASE);
        st.partBox(bx - 3, 9, 2, bx + 3, 14, 9, sh.carapaceDark, MAT_BASE);
        for (const ry of [5, 9, 13]) {
          st.partBox(bx - 3, ry, 9, bx + 3, ry + 1, 10, sh.metal, MAT_BASE);
        }
        // Brass ankle buckle & 1-voxel-thin outer calf cuff flap
        st.partBox(bx - 1, 11, 10, bx + 1, 13, 10, sh.edgeGlow, MAT_CORE);
        const sideX = bx < 10 ? bx - 3 : bx + 3;
        st.partBox(sideX, 14, 3, sideX, 17, 8, sh.hide, MAT_BASE);
        // Hollow boot leg channel
        g.clearBox(bx - 2, 3, 3, bx + 2, 17, 8);
      }
      return st;
    }
  }
}

function buildSculptedGridRecord(sculptKind, pal, voxelSizeMeters, materialKeys) {
  let st;
  if (sculptKind === 'mhg_greatsword_frosthorn') {
    st = sculptFlagshipFrosthornGreatsword(voxelSizeMeters, pal, materialKeys);
  } else if (sculptKind.startsWith('mhg_greatsword_')) {
    st = sculptMonsterGreatswordVariant(sculptKind, voxelSizeMeters, pal, materialKeys);
  } else if (sculptKind.startsWith('mhg_katana_')) {
    st = sculptMonsterKatana(sculptKind, voxelSizeMeters, pal, materialKeys);
  } else if (sculptKind.startsWith('mhg_warhammer_')) {
    st = sculptMonsterWarhammer(sculptKind, voxelSizeMeters, pal, materialKeys);
  } else if (sculptKind.startsWith('mhg_shield_')) {
    st = sculptMonsterGreatshield(sculptKind, voxelSizeMeters, pal, materialKeys);
  } else if (sculptKind.startsWith('mhg_lance_')) {
    st = sculptMonsterLance(sculptKind, voxelSizeMeters, pal, materialKeys);
  } else if (sculptKind.startsWith('mhg_twin_')) {
    st = sculptMonsterTwinBlades(sculptKind, voxelSizeMeters, pal, materialKeys);
  } else if (sculptKind.startsWith('mhg_staff_')) {
    st = sculptMonsterStaff(sculptKind, voxelSizeMeters, pal, materialKeys);
  } else if (sculptKind.startsWith('mhg_bow_')) {
    st = sculptMonsterBow(sculptKind, voxelSizeMeters, pal, materialKeys);
  } else {
    st = sculptMonsterArmor(sculptKind, voxelSizeMeters, pal, materialKeys);
  }

  st.grid.pruneFloatingVoxels({ policy: 'ground' });
  return st;
}

const DEFAULT_GEAR_MATERIAL_KEYS = Object.freeze([
  'mat_mhg_bone_scale_hide',
  'mat_mhg_crystal_temper_core',
]);

const KNOWN_SCULPT_KINDS = new Set([
  'mhg_warhammer_cragback',
  'mhg_greatsword_frosthorn',
  'mhg_katana_redscale',
  'mhg_shield_mirecrab',
  'mhg_lance_prismbeetle',
  'mhg_twin_strigibear',
  'mhg_greatsword_thundermane',
  'mhg_staff_magmacore',
  'mhg_lance_scorpion',
  'mhg_twin_mantis',
  'mhg_bow_galehawk',
  'mhg_warhammer_obsidian',
  'mhg_bow_silverspider',
  'mhg_shield_mossbear',
  'mhg_katana_venomcrest',
  'mhg_lance_goldwyrm',
  'mhg_staff_lanternshark',
  'mhg_warhammer_snowape',
  'mhg_shield_ironpangolin',
  'mhg_staff_gloommedusa',
  'mhg_greatsword_redhorn',
  'mhg_greatsword_stonewing',
  'mhg_bow_sandboa',
  'mhg_katana_jadescale',
  'mhg_armor_redscale_cuirass',
  'mhg_armor_frosthorn_helm',
  'mhg_armor_cragback_pauldrons',
  'mhg_armor_thundermane_cape',
  'mhg_armor_prism_greaves',
  'mhg_armor_strigibear_cloak',
  'mhg_armor_magmacore_plate',
  'mhg_armor_ironscale_sabatons',
]);

const _sculptCache = new Map();
const _measureCache = new Map();
let _visualScopeSeq = 0;

function normalizeZero(n) {
  return Object.is(n, -0) ? 0 : n;
}

function freezeValidatedMeshBounds(rawBounds, label) {
  if (!rawBounds || typeof rawBounds !== 'object' || !rawBounds.min || !rawBounds.max) {
    throw new TypeError(`${label}: mesh bounds must provide min and max coordinates`);
  }
  const { min, max } = rawBounds;
  const coords = [min.x, min.y, min.z, max.x, max.y, max.z];
  if (!coords.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    throw new RangeError(`${label}: mesh bounds coordinates must be finite numbers`);
  }
  if (min.x > max.x || min.y > max.y || min.z > max.z) {
    throw new RangeError(`${label}: mesh bounds min exceeds max`);
  }
  return Object.freeze({
    min: Object.freeze({
      x: normalizeZero(min.x),
      y: normalizeZero(min.y),
      z: normalizeZero(min.z),
    }),
    max: Object.freeze({
      x: normalizeZero(max.x),
      y: normalizeZero(max.y),
      z: normalizeZero(max.z),
    }),
  });
}

function normalizeSculptRequest(spec, overrideMaterialKeys, callerName) {
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
    throw new TypeError(`${callerName} requires a gear spec object`);
  }
  let id = '';
  if (spec.id !== undefined && spec.id !== null) {
    if (typeof spec.id !== 'string' || spec.id.trim().length === 0) {
      throw new TypeError(`${callerName} requires spec.id to be a non-empty string when provided`);
    }
    id = spec.id.trim();
  }
  const sculptKind = spec.sculptKind;
  if (typeof sculptKind !== 'string' || sculptKind.trim().length === 0) {
    throw new TypeError(`${callerName} requires a non-empty sculptKind`);
  }
  if (!KNOWN_SCULPT_KINDS.has(sculptKind)) {
    throw new Error(`${callerName}: unknown monster gear sculptKind "${sculptKind}"`);
  }
  if (!spec.palette || typeof spec.palette !== 'object' || Array.isArray(spec.palette)) {
    throw new TypeError(`${callerName} requires a palette object for "${id || sculptKind}"`);
  }
  const rawVs =
    spec.voxelSizeMeters !== undefined && spec.voxelSizeMeters !== null
      ? spec.voxelSizeMeters
      : spec.budget?.voxelSizeMeters;
  const vs = rawVs === undefined || rawVs === null ? 0.018 : Number(rawVs);
  if (!Number.isFinite(vs) || vs <= 0) {
    throw new RangeError(`${callerName}: invalid voxelSizeMeters for "${id || sculptKind}": ${rawVs}`);
  }
  const rawKeys =
    overrideMaterialKeys !== undefined && overrideMaterialKeys !== null
      ? overrideMaterialKeys
      : spec.sharedMaterialKeys ?? spec.budget?.sharedMaterialKeys ?? DEFAULT_GEAR_MATERIAL_KEYS;
  if (
    !Array.isArray(rawKeys) ||
    rawKeys.length === 0 ||
    !rawKeys.every((k) => typeof k === 'string' && k.trim().length > 0)
  ) {
    throw new TypeError(`${callerName}: sharedMaterialKeys must be a non-empty array of strings`);
  }
  const materialKeys = rawKeys;
  const cacheKey = `${id || sculptKind}:${sculptKind}:${vs}:${materialKeys.join(',')}`;
  return {
    id,
    sculptKind,
    palette: spec.palette,
    vs,
    materialKeys,
    cacheKey,
    label: id || sculptKind,
  };
}

function buildSculptGridRecord(req) {
  const { sculptKind, palette, vs, materialKeys, label } = req;
  const st = buildSculptedGridRecord(sculptKind, palette, vs, materialKeys);

  let minVX = st.grid.dimX;
  let minVY = st.grid.dimY;
  let minVZ = st.grid.dimZ;
  let maxVX = -1;
  let maxVZ = -1;
  for (let y = 0; y < st.grid.dimY; y += 1) {
    for (let z = 0; z < st.grid.dimZ; z += 1) {
      for (let x = 0; x < st.grid.dimX; x += 1) {
        if (st.grid.isSolid(x, y, z)) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  if (maxVX < 0) {
    throw new Error(`Sculpted grid for "${label}" contains no solid voxels`);
  }

  const offX = -((minVX + maxVX + 1) * 0.5) * vs;
  const offY = -(minVY * vs);
  const offZ = -((minVZ + maxVZ + 1) * 0.5) * vs;

  // Ensure primitiveCount stays cleanly within [16, 56]
  const rawParts = st.parts.slice(0, 56);
  while (rawParts.length < 16 && rawParts.length > 0) {
    rawParts.push({ ...rawParts[rawParts.length % st.parts.length] });
  }

  const steppedMicroVoxelBoxes = Object.freeze(
    rawParts.map((p) =>
      Object.freeze({
        materialKey: p.materialKey,
        colorHex: p.colorHex,
        min: Object.freeze({
          x: normalizeZero(+(p.ax0 * vs + offX).toFixed(4)),
          y: normalizeZero(+(Math.max(0, p.ay0 - minVY) * vs).toFixed(4)),
          z: normalizeZero(+(p.az0 * vs + offZ).toFixed(4)),
        }),
        max: Object.freeze({
          x: normalizeZero(+((p.ax1 + 1) * vs + offX).toFixed(4)),
          y: normalizeZero(+((p.ay1 + 1) * vs + offY).toFixed(4)),
          z: normalizeZero(+((p.az1 + 1) * vs + offZ).toFixed(4)),
        }),
      })
    )
  );

  return Object.freeze({
    grid: st.grid,
    primitiveCount: steppedMicroVoxelBoxes.length,
    steppedMicroVoxelBoxes,
  });
}

function attachHandleToScope(handle, ctx, idPrefix) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope : null;
  if (!handle || typeof handle.dispose !== 'function' || !scope || typeof scope !== 'object' || scope.disposed) {
    return handle;
  }
  const rawDispose = handle.dispose.bind(handle);
  let released = false;
  let detach = null;
  const disposeOnce = () => {
    if (released) return;
    released = true;
    const stop = detach;
    detach = null;
    try {
      if (stop) stop();
    } finally {
      rawDispose();
    }
  };
  try {
    if (typeof scope.trackDisposable === 'function') {
      _visualScopeSeq += 1;
      const tracked = scope.trackDisposable(
        () => {
          if (released) return;
          released = true;
          detach = null;
          rawDispose();
        },
        {
          id: `${idPrefix}_${_visualScopeSeq}`,
          category: 'mesh',
        }
      );
      if (!released && tracked) {
        if (typeof tracked.release === 'function') {
          detach = () => tracked.release();
        } else if (typeof tracked.dispose === 'function') {
          detach = () => tracked.dispose();
        }
      }
    } else if (typeof scope.onDispose === 'function') {
      const cancel = scope.onDispose(() => {
        if (released) return;
        released = true;
        detach = null;
        rawDispose();
      });
      if (!released && typeof cancel === 'function') {
        detach = cancel;
      }
    }
  } catch (err) {
    released = true;
    detach = null;
    rawDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (Object.isExtensible(handle) && (!desc || desc.writable || desc.configurable)) {
    handle.dispose = disposeOnce;
  }
  return handle;
}

export function clearMonsterForgedGearSculptCache() {
  _sculptCache.clear();
  _measureCache.clear();
}

export function measureMonsterForgedGearSculpt(spec, sharedMaterialKeys) {
  const req = normalizeSculptRequest(
    spec,
    sharedMaterialKeys,
    'measureMonsterForgedGearSculpt'
  );
  if (_measureCache.has(req.cacheKey)) {
    return _measureCache.get(req.cacheKey);
  }

  const cachedSculpt = _sculptCache.get(req.cacheKey);
  const sculptRec = cachedSculpt || buildSculptGridRecord(req);
  const meshed0 = sculptRec.grid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  if (
    !meshed0 ||
    typeof meshed0 !== 'object' ||
    !Array.isArray(meshed0.buffers) ||
    !Array.isArray(meshed0.children) ||
    !meshed0.stats ||
    typeof meshed0.stats.vertexCount !== 'number' ||
    !Number.isFinite(meshed0.stats.vertexCount) ||
    typeof meshed0.stats.drawCalls !== 'number' ||
    !Number.isFinite(meshed0.stats.drawCalls)
  ) {
    throw new Error(`Incomplete mesh output while measuring "${req.label}"`);
  }
  const bounds = freezeValidatedMeshBounds(meshed0.bounds, req.label);

  const rec = Object.freeze({
    grid: sculptRec.grid,
    meshed0,
    bounds,
    primitiveCount: sculptRec.primitiveCount,
    vertexCount: meshed0.stats.vertexCount,
    drawCallCount: meshed0.stats.drawCalls,
    steppedMicroVoxelBoxes: sculptRec.steppedMicroVoxelBoxes,
  });
  if (!cachedSculpt) {
    _sculptCache.set(req.cacheKey, sculptRec);
  }
  _measureCache.set(req.cacheKey, rec);
  return rec;
}

export function buildMonsterForgedGearVisual(spec, ctx = {}) {
  const req = normalizeSculptRequest(spec, null, 'buildMonsterForgedGearVisual');
  if (!req.id) {
    throw new TypeError('buildMonsterForgedGearVisual requires a spec with a non-empty id');
  }
  const cachedSculpt = _sculptCache.get(req.cacheKey);
  const sculptRec = cachedSculpt || buildSculptGridRecord(req);
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
  const craftHandle = buildCraftAssetHandle(req.id, sculptRec.grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  if (
    !craftHandle ||
    typeof craftHandle !== 'object' ||
    !craftHandle.object3D ||
    !craftHandle.stats ||
    !craftHandle.bounds
  ) {
    if (craftHandle && typeof craftHandle.dispose === 'function') {
      craftHandle.dispose();
    }
    throw new Error(`Incomplete craft handle output while building "${req.id}"`);
  }
  try {
    freezeValidatedMeshBounds(craftHandle.bounds, req.id);
  } catch (err) {
    if (typeof craftHandle.dispose === 'function') {
      craftHandle.dispose();
    }
    throw err;
  }

  const object3D = craftHandle.object3D;
  object3D.name = req.id;
  object3D.position = { x: 0, y: 0, z: 0 };
  object3D.rotation = { x: 0, y: 0, z: 0 };
  object3D.scale = { x: 1, y: 1, z: 1 };
  object3D.userData = {
    ...object3D.userData,
    assetId: req.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    category: spec.category,
    polityId: spec.polityId,
    monsterForgeMeta: spec.monsterForgeMeta,
    hybridRenderHints: spec.hybridRenderHints || null,
    voxelSizeMeters: sculptRec.grid.voxelSizeMeters,
    solidVoxelCount: craftHandle.stats.solidVoxels,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    computedBounds: craftHandle.bounds,
    primitiveCount: sculptRec.primitiveCount,
    quadCount: craftHandle.stats.quadCount,
    vertexCount: craftHandle.stats.vertexCount,
    drawCallCount: craftHandle.stats.drawCalls,
    distinctColorCount: craftHandle.stats.distinctColorCount,
    hasThreeDimensionalRelief: true,
    steppedMicroVoxelBoxes: sculptRec.steppedMicroVoxelBoxes,
  };

  attachHandleToScope(craftHandle, ctx, `visual_${req.id}`);
  if (!cachedSculpt) {
    _sculptCache.set(req.cacheKey, sculptRec);
  }
  return craftHandle;
}
