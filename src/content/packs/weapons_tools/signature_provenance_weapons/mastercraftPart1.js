/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 13 (Carbon-04):
 * Part 1/2 (First 18 Melee Signature Provenance Weapons of `pack_c9_signature_provenance_weapons`):
 *   - Family 1 (4): Longswords, pierced leaf-guard rapier, frost broadsword & red-bronze greatsword
 *   - Family 2 (4): Scallop-basket naval cutlass, gilt crescent shamshir, harnessed twin huntblades & obsidian cleaver
 *   - Family 3 (4): Dwarven runic blockhammer, belfry bronze ramhammer, stormquartz maul & cragbone siege greatmaul
 *   - Family 4 (4): Silvermoon birch spear, frostpass vamplate pike, coral trident & red-iron flamegrain halberd
 *   - Family 5 (2): Highland double-crescent greataxe & Northmarch wolftooth bearded axe
 *
 * Strict hygiene & contract guarantees:
 * - Zero Unicode emoji, zero middle-dot characters, zero forbidden smooth tokens, zero combat/drop numbers.
 * - `metal_voxel` applied exclusively to true metallic surfaces; matte wood/leather/bone/fur/stone & emissive gems/runes.
 * - 100% 6-connected single-component sculptures (`pruned === 0`), preserving `attachmentProfile`, `gripSockets`,
 *   `discoveryMeta`, `visualCraftMeta`, `interactionSockets`, and `{ contractBudget: true }` `budgetVariant`.
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

function turnAxisProfile(g, cx, cz, profile, colorFn, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    const span = Math.max(1, hi - lo);
    for (let y = lo; y <= hi; y += 1) {
      const t = y1 === y0 ? 1 : (y - y0) / (y1 - y0);
      const r = Math.max(0.6, r0 + (r1 - r0) * Math.max(0, Math.min(1, t)));
      const lim = Math.ceil(r);
      const isFn = typeof colorFn === 'function';
      for (let dz = -lim; dz <= lim; dz += 1) {
        for (let dx = -lim; dx <= lim; dx += 1) {
          if (dx * dx + dz * dz <= r * r + 0.15) {
            const x = Math.round(cx + dx);
            const z = Math.round(cz + dz);
            g.set(x, y, z, isFn ? colorFn(x, y, z) : colorFn, mat);
          }
        }
      }
    }
  }
}

function sweepCurve3D(g, pts, r0, r1, colorFn, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.25));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.75, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        colorFn,
        mat
      );
    }
  }
}

function sculptWrappedGrip(g, cx, cz, y0, y1, rx, rz, leatherA, leatherB, cordHex) {
  const limX = Math.ceil(rx + 1);
  const limZ = Math.ceil(rz + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -limZ; dz <= limZ; dz += 1) {
      for (let dx = -limX; dx <= limX; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        const ang = Math.atan2(dz, dx);
        const isCord = ((y + Math.round((ang + Math.PI) * 2.2)) % 5) === 0;
        const maxD = isCord ? 1.16 : 1.0;
        if (d <= maxD) {
          const col = isCord ? cordHex : ((y >> 1) & 1) === 0 ? leatherA : leatherB;
          g.set(cx + dx, y, cz + dz, col, 1);
        }
      }
    }
  }
}

function sculptDoubleEdgedBlade(g, {
  cx,
  cz,
  y0,
  y1,
  halfWFn,
  halfZMax = 3,
  edgeFn,
  bevelFn,
  coreFn,
  fullerFn,
  ridgeFn = null,
  fullerStart = 0.04,
  fullerEnd = 0.72,
  ridgeEnd = 0.84,
  mat = 'metal_voxel',
}) {
  const len = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / len;
    const hw = Math.max(0, Math.round(halfWFn(t, y)));
    if (hw === 0) {
      g.set(cx, y, cz, typeof edgeFn === 'function' ? edgeFn(cx, y, cz) : edgeFn, mat);
      continue;
    }
    const inFuller = t >= fullerStart && t <= fullerEnd && hw >= 4;
    const hasRidge = ridgeFn !== null && t <= ridgeEnd;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      const edgeDist = hw - adx;
      let hz;
      let colFn;
      if (edgeDist === 0) {
        hz = 0;
        colFn = edgeFn;
      } else if (edgeDist <= 2) {
        hz = Math.min(halfZMax - 1, 1);
        colFn = bevelFn;
      } else if (hasRidge && adx <= 1) {
        hz = halfZMax;
        colFn = ridgeFn;
      } else if (inFuller && (hasRidge ? (adx >= 2 && adx <= 3) : adx <= 2)) {
        hz = Math.max(1, halfZMax - 2);
        colFn = fullerFn;
      } else {
        hz = Math.max(1, halfZMax - 1);
        colFn = coreFn;
      }
      g.box(cx + dx, y, cz - hz, cx + dx, y, cz + hz, colFn, mat);
    }
  }
}

function finalizeWeaponV3(id, g, ctx) {
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx);
  h.object3D.prunedFloatingVoxelCount = pruneRes.pruned;
  return h;
}

// ============================================================================
// Family 1: Longswords, Pierced Rapier, Cold Broadsword & Red-Bronze Greatsword
// ============================================================================

// 1. c9_wpn_dawn_giltridge_longsword (晨辉金脊剑, vs = 0.0064m, ~1.22m)
function buildDawnGiltridgeLongswordV3(id, ctx) {
  const g = grid(58, 194, 18, 0.0064);
  const cx = 29;
  const cz = 9;
  const edgeSteel = paint('metal', 0xf4f7fc);
  const brightSteel = paint('metal', 0xcbd6e6);
  const midSteel = paint('metal', 0x8e9cb0);
  const fullerDark = paint('metal', 0x4b5668);
  const sunBrass = paint('metal', 0xe0b243);
  const deepGold = paint('metal', 0x9e731f);

  // Sunburst octagonal brass pommel with inset ruby cabochon (y = 0..13)
  turnAxisProfile(g, cx, cz, [[0, 2.5], [4, 6.2], [9, 6.4], [13, 3.6]], sunBrass, 'metal_voxel');
  g.box(cx - 2, 5, cz - 7, cx + 2, 8, cz + 7, deepGold, 'metal_voxel');
  g.box(cx - 1, 6, cz - 7, cx + 1, 7, cz + 7, 0xe11d48, 'emissive_glass');

  // Calfskin spiral cord-wrapped grip & brass ferrules (y = 13..43)
  sculptWrappedGrip(g, cx, cz, 14, 41, 3.8, 2.9, 0x5e3622, 0x73442c, 0x331c10);
  turnAxisProfile(g, cx, cz, [[12, 4.2], [14, 4.0]], deepGold, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[41, 4.2], [44, 5.2]], sunBrass, 'metal_voxel');

  // Swept winged sun-crest crossguard (x = cx - 24..cx + 24, y = 43..55, z = cz - 6..cz + 6)
  g.box(cx - 5, 43, cz - 6, cx + 5, 51, cz + 6, sunBrass, 'metal_voxel');
  g.box(cx - 2, 45, cz - 7, cx + 2, 49, cz + 7, 0xf43f5e, 'emissive_glass');
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 4, 46, cz],
        [cx + s * 14, 47, cz],
        [cx + s * 22, 51, cz],
        [cx + s * 25, 54, cz],
      ],
      3.8,
      2.0,
      sunBrass,
      'metal_voxel'
    );
    sweepCurve3D(
      g,
      [
        [cx + s * 5, 48, cz],
        [cx + s * 13, 52, cz],
      ],
      2.0,
      1.3,
      deepGold,
      'metal_voxel'
    );
  }

  // Bimetallic knightly blade with raised gilt-brass central spine & twin gold-threaded fullers (y = 49..191)
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 49,
    y1: 191,
    halfWFn: (t) => (t < 0.76 ? 10.5 - t * 3.0 : Math.max(0, ((1 - t) / 0.24) * 8.2)),
    halfZMax: 3,
    edgeFn: edgeSteel,
    bevelFn: brightSteel,
    coreFn: midSteel,
    fullerFn: fullerDark,
    ridgeFn: sunBrass,
    fullerStart: 0.04,
    fullerEnd: 0.70,
    ridgeEnd: 0.85,
  });
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 3, 56, cz + 2], [cx + s * 3, 134, cz + 2]], deepGold, 0, 'metal_voxel');
    strand(g, [[cx + s * 3, 56, cz - 2], [cx + s * 3, 134, cz - 2]], deepGold, 0, 'metal_voxel');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 2. c9_wpn_verdant_hollow_rapierblade (青纹镂空剑, vs = 0.0062m, ~1.18m)
function buildVerdantHollowRapierbladeV3(id, ctx) {
  const g = grid(56, 194, 28, 0.0062);
  const cx = 28;
  const cz = 14;
  const silverEdge = paint('metal', 0xeef9f4);
  const veinsilver = paint('metal', 0xbddbd0);
  const greenSteel = paint('metal', 0x6f9e8f);
  const darkEmerald = paint('metal', 0x355c51);
  const leafGold = paint('metal', 0xc9a855);

  // Veinsilver & emerald-jade teardrop pommel + green deerhide spiral grip (y = 0..38)
  turnAxisProfile(g, cx, cz, [[0, 2.0], [5, 5.5], [10, 4.8], [13, 3.0]], veinsilver, 'metal_voxel');
  g.box(cx - 2, 5, cz - 6, cx + 2, 8, cz + 6, 0x22c55e, 'emissive_glass');
  sculptWrappedGrip(g, cx, cz, 13, 36, 3.3, 2.7, 0x455931, 0x5a7341, 0x26331a);

  // Sweeping S-knuckle bow & openwork leaf-lattice cup guard (y = 12..54, r up to 12 in X & Z)
  sweepCurve3D(
    g,
    [
      [cx + 3, 12, cz],
      [cx + 15, 22, cz],
      [cx + 16, 36, cz],
      [cx + 11, 44, cz],
    ],
    1.8,
    2.0,
    leafGold,
    'metal_voxel'
  );
  // Pierced botanical cup-hilt shell (y = 36..51) with solid 6-connected base collar, rim & 8 leaf ribs
  turnAxisProfile(g, cx, cz, [[36, 5.5], [38, 7.8]], leafGold, 'metal_voxel');
  for (let deg = 0; deg < 360; deg += 45) {
    const rad = (deg * Math.PI) / 180;
    sweepCurve3D(
      g,
      [
        [cx + Math.round(Math.cos(rad) * 5), 37, cz + Math.round(Math.sin(rad) * 5)],
        [cx + Math.round(Math.cos(rad) * 10), 44, cz + Math.round(Math.sin(rad) * 10)],
        [cx + Math.round(Math.cos(rad) * 11), 50, cz + Math.round(Math.sin(rad) * 11)],
      ],
      1.3,
      1.2,
      leafGold,
      'metal_voxel'
    );
  }
  for (const ry of [43, 50]) {
    const rr = ry === 43 ? 10 : 11;
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const px = Math.round(cx + Math.cos(rad) * rr);
      const pz = Math.round(cz + Math.sin(rad) * rr);
      g.box(px - 1, ry - 1, pz, px + 1, ry + 1, pz, ry === 50 ? leafGold : veinsilver, 'metal_voxel');
    }
  }
  // Swept leaf quillions & ricasso pas-d'ane side loops
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 4, 43, cz],
        [cx + s * 16, 45, cz],
        [cx + s * 24, 49 + s * 3, cz],
      ],
      2.2,
      1.4,
      leafGold,
      'metal_voxel'
    );
  }
  g.box(cx - 3, 36, cz - 3, cx + 3, 52, cz + 3, darkEmerald, 'metal_voxel');

  // Slender veinsilver blade with 3 real pierced hollow diamond lightening windows (y = 50..191)
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 50,
    y1: 191,
    halfWFn: (t) => (t < 0.48 ? 8.0 - t * 2.5 : Math.max(0, ((1 - t) / 0.52) * 6.8)),
    halfZMax: 3,
    edgeFn: silverEdge,
    bevelFn: veinsilver,
    coreFn: greenSteel,
    fullerFn: darkEmerald,
    ridgeFn: leafGold,
    fullerStart: 0.46,
    fullerEnd: 0.78,
    ridgeEnd: 0.90,
  });
  for (const wy of [64, 82, 100]) {
    g.box(cx - 3, wy - 6, cz - 3, cx + 3, wy + 6, cz + 3, leafGold, 'metal_voxel');
    g.clearBox(cx - 2, wy - 4, cz - 4, cx + 2, wy + 4, cz + 4);
    g.box(cx - 1, wy - 8, cz - 2, cx + 1, wy - 7, cz + 2, 0x34d399, 'emissive_glass');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 3. c9_wpn_frostridge_cold_broadsword (霜棱寒阔剑, vs = 0.0064m, ~1.16m)
function buildFrostridgeColdBroadswordV3(id, ctx) {
  const g = grid(56, 186, 18, 0.0064);
  const cx = 28;
  const cz = 9;
  const frostEdge = paint('metal', 0xebf6ff);
  const paleSteel = paint('metal', 0xb6d2eb);
  const coldIron = paint('metal', 0x6f8ca8);
  const darkIron = paint('metal', 0x334457);
  const wolfBone = paint('ashlar', 0xe3e0d5);

  // Clawed cold-iron pommel clasping a glowing frost-quartz core (y = 0..13)
  turnAxisProfile(g, cx, cz, [[0, 2.5], [4, 6.2], [10, 5.8], [13, 3.6]], darkIron, 'metal_voxel');
  g.box(cx - 2, 4, cz - 7, cx + 2, 9, cz + 7, 0x38bdf8, 'emissive_glass');

  // Charcoal shagreen leather grip (y = 13..42)
  sculptWrappedGrip(g, cx, cz, 13, 41, 4.0, 3.0, 0x303742, 0x414a57, 0x1a1f26);

  // Riveted northern wolf-head & downward-fang crossguard (x = cx - 23..cx + 23, y = 40..53)
  g.box(cx - 7, 41, cz - 6, cx + 7, 51, cz + 6, darkIron, 'metal_voxel');
  g.box(cx - 3, 44, cz - 7, cx + 3, 49, cz + 7, 0x7dd3fc, 'emissive_glass');
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 6, 46, cz],
        [cx + s * 16, 45, cz],
        [cx + s * 22, 42, cz],
      ],
      4.0,
      2.4,
      coldIron,
      'metal_voxel'
    );
    // Wolf-fang downward lugs
    sweepCurve3D(g, [[cx + s * 19, 43, cz], [cx + s * 22, 37, cz]], 1.8, 0.9, wolfBone, 1);
    sweepCurve3D(g, [[cx + s * 13, 44, cz], [cx + s * 15, 39, cz]], 1.6, 0.9, wolfBone, 1);
  }

  // Broad 4-arris northern cold-steel blade with glowing frost-rune channel (y = 49..183)
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 49,
    y1: 183,
    halfWFn: (t) => (t < 0.78 ? 13.0 - t * 2.2 : Math.max(0, ((1 - t) / 0.22) * 11.2)),
    halfZMax: 3,
    edgeFn: frostEdge,
    bevelFn: paleSteel,
    coreFn: coldIron,
    fullerFn: darkIron,
    ridgeFn: null,
    fullerStart: 0.03,
    fullerEnd: 0.72,
  });
  for (let ry = 58; ry <= 136; ry += 14) {
    strand(g, [[cx - 2, ry, cz + 2], [cx + 2, ry + 5, cz + 2], [cx - 2, ry + 10, cz + 2]], 0x7dd3fc, 0, 'emissive_glass');
    strand(g, [[cx - 2, ry, cz - 2], [cx + 2, ry + 5, cz - 2], [cx - 2, ry + 10, cz - 2]], 0x7dd3fc, 0, 'emissive_glass');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 4. c9_wpn_redbronze_smelt_greatsword (赤铜熔巨剑, vs = 0.0078m, ~1.61m)
function buildRedbronzeSmeltGreatswordV3(id, ctx) {
  const g = grid(66, 210, 20, 0.0078);
  const cx = 33;
  const cz = 10;
  const copperEdge = paint('metal', 0xf2dfd3);
  const redBronze = paint('metal', 0xc96438);
  const deepBronze = paint('metal', 0x873b1d);
  const darkCore = paint('metal', 0x2f323b);
  const gunmetal = paint('metal', 0x5c616e);
  const brass = paint('metal', 0xd9a84e);

  // Heavy crucible wheel counterweight pommel & long two-handed asbestos-leather grip (y = 0..54)
  turnAxisProfile(g, cx, cz, [[0, 3.0], [5, 7.5], [10, 7.5], [14, 4.2]], redBronze, 'metal_voxel');
  g.box(cx - 3, 5, cz - 8, cx + 3, 9, cz + 8, brass, 'metal_voxel');
  sculptWrappedGrip(g, cx, cz, 14, 51, 4.2, 3.2, 0x4d342a, 0x614236, 0x261915);
  turnAxisProfile(g, cx, cz, [[31, 4.8], [34, 4.8]], brass, 'metal_voxel');

  // Foundry anvil crossguard with upturned furnace horns (x = cx - 28..cx + 28, y = 51..66)
  g.box(cx - 8, 51, cz - 7, cx + 8, 63, cz + 7, deepBronze, 'metal_voxel');
  g.box(cx - 4, 54, cz - 8, cx + 4, 60, cz + 8, 0xff6b2b, 'emissive_lamp');
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 7, 56, cz],
        [cx + s * 19, 59, cz],
        [cx + s * 28, 66, cz],
      ],
      4.5,
      2.4,
      redBronze,
      'metal_voxel'
    );
  }

  // Leather-bound ricasso & twin forward parry-hooks (y = 63..86)
  sculptWrappedGrip(g, cx, cz, 64, 80, 7.2, 3.5, 0x3b2820, 0x4f362c, 0xd9a84e);
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 7, 80, cz],
        [cx + s * 16, 83, cz],
        [cx + s * 20, 88, cz],
      ],
      2.8,
      1.5,
      redBronze,
      'metal_voxel'
    );
  }

  // Colossal bimetallic red-bronze & black-steel greatsword blade with glowing smelt-ember fuller (y = 80..207)
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 80,
    y1: 207,
    halfWFn: (t) => (t < 0.76 ? 15.5 - t * 2.0 : Math.max(0, ((1 - t) / 0.24) * 14.0)),
    halfZMax: 4,
    edgeFn: copperEdge,
    bevelFn: redBronze,
    coreFn: gunmetal,
    fullerFn: darkCore,
    ridgeFn: deepBronze,
    fullerStart: 0.04,
    fullerEnd: 0.74,
    ridgeEnd: 0.86,
  });
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 3, 86, cz + 3], [cx + s * 3, 166, cz + 3]], 0xff7b29, 0, 'emissive_lamp');
    strand(g, [[cx + s * 3, 86, cz - 3], [cx + s * 3, 166, cz - 3]], 0xff7b29, 0, 'emissive_lamp');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// Family 2: Naval Cutlass, Gilt Shamshir, Twin Huntblades & Obsidian Cleaver
// ============================================================================

function sculptCurvedSingleEdgeBlade(g, {
  cz,
  y0,
  y1,
  spineXFn,
  widthFn,
  halfZ = 2,
  spineFn,
  flatFn,
  bevelFn,
  edgeFn,
  fullerFn = null,
  mat = 'metal_voxel',
}) {
  const len = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / len;
    const xSpine = Math.round(spineXFn(t));
    const w = Math.max(1, Math.round(widthFn(t)));
    for (let i = 0; i < w; i += 1) {
      const x = xSpine + i;
      const fromEdge = w - 1 - i;
      let hz = halfZ;
      let fn = flatFn;
      if (fromEdge === 0) {
        hz = 0;
        fn = edgeFn;
      } else if (fromEdge <= 2) {
        hz = Math.max(1, halfZ - 1);
        fn = bevelFn;
      } else if (i <= 2) {
        hz = halfZ;
        fn = spineFn;
      } else if (fullerFn && i >= 3 && i <= 5 && t > 0.06 && t < 0.75) {
        hz = Math.max(1, halfZ - 1);
        fn = fullerFn;
      }
      g.box(x, y, cz - hz, x, y, cz + hz, fn, mat);
    }
  }
}

// 5. c9_wpn_greysail_naval_cutlass (灰帆海弯刀, vs = 0.0060m, ~0.96m)
function buildGreysailNavalCutlassV3(id, ctx) {
  const g = grid(48, 164, 26, 0.0060);
  const cx = 22;
  const cz = 13;
  const nickelEdge = paint('metal', 0xf0f5fa);
  const nickelLight = paint('metal', 0xc2d0de);
  const nickelMid = paint('metal', 0x8292a3);
  const spineDark = paint('metal', 0x424d5c);
  const brass = paint('metal', 0xd9a844);
  const deepBrass = paint('metal', 0x916a20);

  // Brass capstan pommel & oiled teal-grey rayskin grip (y = 0..38)
  turnAxisProfile(g, cx, cz, [[0, 2.5], [5, 5.5], [10, 4.6]], brass, 'metal_voxel');
  sculptWrappedGrip(g, cx, cz, 10, 38, 3.8, 2.9, 0x354547, 0x475b5e, 0x1d2628);

  // Ribbed brass scallop-shell half-basket handguard wrapping +X knuckle flank (y = 7..43, z = cz-10..cz+10)
  g.box(cx - 10, 38, cz - 7, cx + 15, 42, cz + 7, brass, 'metal_voxel');
  sweepCurve3D(g, [[cx - 9, 40, cz], [cx - 14, 44, cz]], 2.4, 1.5, deepBrass, 'metal_voxel');
  for (let y = 8; y <= 40; y += 1) {
    const u = (y - 8) / 32;
    const shellX = cx + 4 + Math.round(Math.sin(u * Math.PI) * 11);
    const shellZ = Math.round(4 + Math.sin(u * Math.PI) * 6.5);
    for (let dz = -shellZ; dz <= shellZ; dz += 1) {
      const curveBack = Math.round((dz * dz) / Math.max(1, shellZ * 1.4));
      const x = shellX - curveBack;
      const isRib = (Math.abs(dz) % 3 === 0) || (y % 7 === 0);
      g.box(x - 2, y, cz + dz, x, y, cz + dz, isRib ? deepBrass : brass, 'metal_voxel');
    }
  }
  g.box(cx + 12, 22, cz - 2, cx + 15, 27, cz + 2, 0x2dd4bf, 'emissive_glass');

  // Heavy curved naval boarding cutlass blade with clipped bowie point (y = 42..161)
  sculptCurvedSingleEdgeBlade(g, {
    cz,
    y0: 42,
    y1: 161,
    spineXFn: (t) => cx - 5 - Math.pow(t, 1.85) * 9,
    widthFn: (t) => (t < 0.78 ? 14 + t * 4.5 : Math.max(2, ((1 - t) / 0.22) * 18.5)),
    halfZ: 2,
    spineFn: spineDark,
    flatFn: nickelMid,
    bevelFn: nickelLight,
    edgeFn: nickelEdge,
    fullerFn: spineDark,
  });

  return finalizeWeaponV3(id, g, ctx);
}

// 6. c9_wpn_dunesea_gilt_shamshir (沙海金曲刃, vs = 0.0062m, ~1.04m)
function buildDuneseaGiltShamshirV3(id, ctx) {
  const g = grid(54, 170, 20, 0.0062);
  const cx = 31;
  const cz = 10;
  const wootzEdge = paint('metal', 0xf7f6f0);
  const wootzLight = paint('metal', 0xcdd2db);
  const wootzDark = paint('metal', 0x525969);
  const giltGold = paint('metal', 0xebb93e);
  const deepGold = paint('metal', 0x9c721c);
  const ivoryHorn = paint('ashlar', 0xebe0c8);

  // Pistol-curved ivory-horn falcon-head pommel with gilt beak & turquoise eyes (y = 0..14)
  sweepCurve3D(g, [[cx + 8, 3, cz], [cx + 4, 7, cz], [cx, 13, cz]], 4.4, 3.6, ivoryHorn, 1);
  sweepCurve3D(g, [[cx + 8, 4, cz], [cx + 13, 2, cz]], 2.4, 1.0, giltGold, 'metal_voxel');
  g.box(cx + 6, 5, cz - 5, cx + 8, 7, cz + 5, 0x2dd4bf, 'emissive_glass');

  // Crimson steppe-leather grip bound with gold wire (y = 13..39)
  sculptWrappedGrip(g, cx, cz, 13, 39, 3.6, 2.8, 0x7c3626, 0x944230, 0xebb93e);

  // Persian-style gilt-brass langet crossguard with lotus-bud finials & central turquoise jewel (y = 38..49)
  g.box(cx - 5, 36, cz - 6, cx + 5, 48, cz + 6, giltGold, 'metal_voxel');
  g.box(cx - 2, 40, cz - 7, cx + 2, 44, cz + 7, 0x2dd4bf, 'emissive_glass');
  g.box(cx - 16, 40, cz - 3, cx + 16, 44, cz + 3, giltGold, 'metal_voxel');
  g.ellipsoid(cx - 17, 42, cz, 3.5, 3.5, 3.5, deepGold, 'metal_voxel');
  g.ellipsoid(cx + 17, 42, cz, 3.5, 3.5, 3.5, deepGold, 'metal_voxel');

  // Deeply sweeping crescent shamshir blade with gold spine inlay & 5 turquoise studs (y = 45..167)
  const spineAt = (t) => cx - 4 - Math.pow(t, 2.15) * 23;
  sculptCurvedSingleEdgeBlade(g, {
    cz,
    y0: 45,
    y1: 167,
    spineXFn: spineAt,
    widthFn: (t) => (t < 0.80 ? 11.5 + Math.sin(t * Math.PI) * 3.0 : Math.max(2, ((1 - t) / 0.20) * 12.5)),
    halfZ: 2,
    spineFn: deepGold,
    flatFn: wootzDark,
    bevelFn: wootzLight,
    edgeFn: wootzEdge,
    fullerFn: giltGold,
  });
  for (const st of [0.18, 0.32, 0.46, 0.60, 0.72]) {
    const sy = Math.round(45 + st * 122);
    const sx = Math.round(spineAt(st)) + 2;
    g.box(sx, sy - 1, cz - 3, sx + 1, sy + 1, cz + 3, 0x2dd4bf, 'emissive_glass');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 7. c9_wpn_woodshadow_twin_huntknife (林影双猎刀, vs = 0.0058m, ~0.81m, 100% 6-connected!)
function buildWoodshadowTwinHuntknifeV3(id, ctx) {
  const g = grid(62, 144, 22, 0.0058);
  const cx = 31;
  const cz = 11;
  const keenEdge = paint('metal', 0xecf2ee);
  const forestSteel = paint('metal', 0x738a7f);
  const darkCarbon = paint('metal', 0x364740);
  const copper = paint('metal', 0xc87446);
  const antler = paint('ashlar', 0xe6dcc6);
  const walnut = paint('timber', 0x69452a);
  const darkLeather = paint('timber', 0x3b2516);

  // Grounded twin-socket embossed leather & antler ranger display frog base (y = 0..14) + mid-strap buckle (y = 38..48)
  g.box(cx - 21, 0, cz - 6, cx + 21, 6, cz + 6, darkLeather, 1);
  g.box(cx - 17, 6, cz - 5, cx + 17, 10, cz + 5, walnut, 1);
  g.box(cx - 4, 4, cz - 7, cx + 4, 11, cz + 7, copper, 'metal_voxel');

  // Sculpt paired crossing ranger hunting blades (s = -1 primary saber-knife, s = +1 companion gut-hook blade)
  for (const s of [-1, 1]) {
    const zOff = s * 2;
    const tipY = s === -1 ? 140 : 134;
    const xAt = (y) => cx + Math.round(s * (-15 + ((y - 6) / 132) * 33));

    // Stag-antler crown pommel & copper-riveted walnut handle scales (y = 6..40)
    turnAxisProfile(g, xAt(9), cz + zOff, [[5, 4.4], [11, 3.8]], antler, 1);
    for (let y = 11; y <= 39; y += 1) {
      const gx = xAt(y);
      g.box(gx - 3, y, cz + zOff - 2, gx + 3, y, cz + zOff + 2, walnut, 1);
      if (y % 9 === 3) {
        g.box(gx - 3, y, cz + zOff - 3, gx + 3, y + 1, cz + zOff + 3, copper, 'metal_voxel');
      }
    }
    // Antler bolster & copper finger-guard (y = 40..46)
    const bx = xAt(42);
    g.box(bx - 6, 40, cz + zOff - 3, bx + 6, 44, cz + zOff + 3, copper, 'metal_voxel');
    g.box(bx - 4, 44, cz + zOff - 2, bx + 4, 47, cz + zOff + 2, antler, 1);

    // Swept guthook carbon-steel hunting blade (y = 47..tipY)
    for (let y = 47; y <= tipY; y += 1) {
      const t = (y - 47) / (tipY - 47);
      const bxCur = xAt(y);
      const w = Math.max(1, Math.round(t < 0.78 ? 9.5 + Math.sin(t * Math.PI) * 2.5 : ((1 - t) / 0.22) * 10.5));
      // Guthook notch carved on spine near t = 0.80
      const hookCut = (t > 0.74 && t < 0.81) ? 3 : 0;
      for (let i = hookCut; i < w; i += 1) {
        const px = bxCur + s * (i - 3);
        const fromEdge = w - 1 - i;
        const hz = fromEdge === 0 ? 0 : 1;
        const fn = fromEdge === 0 ? keenEdge : fromEdge <= 2 ? forestSteel : darkCarbon;
        g.box(px, y, cz + zOff - hz, px, y, cz + zOff + hz, fn, 'metal_voxel');
      }
    }
  }

  // Crossed leather harness strap & emerald-inlaid copper ranger clasp locking both knives solidly at bolster & crossover
  g.box(cx - 11, 39, cz - 5, cx + 11, 45, cz + 5, darkLeather, 1);
  g.box(cx - 4, 40, cz - 6, cx + 4, 44, cz + 6, copper, 'metal_voxel');
  g.box(cx - 2, 41, cz - 7, cx + 2, 43, cz + 7, 0x4ade80, 'emissive_glass');
  g.box(cx - 5, 69, cz - 4, cx + 5, 76, cz + 4, copper, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// 8. c9_wpn_obsidian_rift_cleaver (黑曜裂斩刀, vs = 0.0065m, ~1.08m)
function buildObsidianRiftCleaverV3(id, ctx) {
  const g = grid(46, 168, 20, 0.0065);
  const cx = 20;
  const cz = 10;
  const obsidianEdge = paint('metal', 0x9aa4c4);
  const obsidianGlass = paint('glaze', 0x26293b);
  const obsidianDeep = paint('glaze', 0x151722);
  const ironSpine = paint('metal', 0x565c66);
  const bone = paint('ashlar', 0xede5d2);

  // Carved pale beast-bone pommel & swamp-green gator-hide grip + bone bolster (y = 0..44)
  turnAxisProfile(g, cx, cz, [[0, 3.0], [5, 6.2], [10, 5.2], [13, 3.8]], bone, 1);
  sculptWrappedGrip(g, cx, cz, 13, 38, 3.9, 3.0, 0x364731, 0x475e40, 0x1f291c);
  g.box(cx - 12, 38, cz - 6, cx + 14, 44, cz + 6, bone, 1);
  g.box(cx - 6, 39, cz - 7, cx + 6, 43, cz + 7, ironSpine, 'metal_voxel');

  // Thick forged-iron spine (-X) with 7 serrated back-teeth & wide knapped volcanic obsidian cleaver blade (+X, y = 44..165)
  for (let y = 44; y <= 165; y += 1) {
    const t = (y - 44) / 121;
    const spineX = cx - 6 - Math.round(Math.sin(t * Math.PI * 0.6) * 2);
    const totalW = t < 0.86 ? Math.round(18 + t * 6) : Math.max(4, Math.round(((1 - t) / 0.14) * 24));
    const backSaw = (y >= 56 && y <= 148 && (y % 13) < 6) ? (y % 13 < 3 ? 4 : 2) : 0;

    // Serrated iron back-spine
    g.box(spineX - backSaw, y, cz - 2, spineX + 4, y, cz + 2, ironSpine, 'metal_voxel');

    // Knapped conchoidal obsidian glass blade slotted into iron spine
    for (let i = 5; i < totalW; i += 1) {
      const px = spineX + i;
      const fromEdge = totalW - 1 - i;
      const facet = ((Math.floor(y / 9) + Math.floor(i / 4)) & 1) === 0;
      if (fromEdge === 0) {
        g.set(px, y, cz, obsidianEdge(px, y, cz), 'metal_voxel');
      } else if (fromEdge <= 3) {
        g.box(px, y, cz - 1, px, y, cz + 1, facet ? obsidianGlass : obsidianEdge, 1);
      } else {
        g.box(px, y, cz - 2, px, y, cz + 2, facet ? obsidianDeep : obsidianGlass, 1);
      }
    }
  }
  // Glowing violet rift-quartz fissure vein running along the iron-to-obsidian seam
  strand(g, [[cx - 1, 50, cz + 3], [cx + 2, 102, cz + 3], [cx - 1, 148, cz + 3]], 0xc084fc, 0, 'emissive_glass');
  strand(g, [[cx - 1, 50, cz - 3], [cx + 2, 102, cz - 3], [cx - 1, 148, cz - 3]], 0xc084fc, 0, 'emissive_glass');

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// Family 3: Runic Blockhammer, Bronze Ramhammer, Stormquartz Maul & Cragbone Greatmaul
// ============================================================================

// 9. c9_wpn_copperanvil_runic_blockhammer (铜砧符方锤, vs = 0.0072m, ~1.07m)
function buildCopperanvilRunicBlockhammerV3(id, ctx) {
  const g = grid(58, 152, 34, 0.0072);
  const cx = 29;
  const cz = 17;
  const steelFace = paint('metal', 0xc9d2de);
  const darkSteel = paint('metal', 0x4b5361);
  const deepIron = paint('metal', 0x2f343d);
  const redCopper = paint('metal', 0xd47a42);
  const deepCopper = paint('metal', 0x8c4820);
  const ashWood = paint('timber', 0xb59162);

  // Faceted copper pommel, cowhide grip, seasoned ash haft & wrought-iron langets (y = 0..112)
  turnAxisProfile(g, cx, cz, [[0, 3.0], [5, 6.2], [10, 4.5]], redCopper, 'metal_voxel');
  sculptWrappedGrip(g, cx, cz, 10, 46, 3.8, 3.2, 0x5c3824, 0x70462e, 0x331d12);
  turnAxisProfile(g, cx, cz, [[46, 3.6], [108, 3.8]], ashWood, 1);
  for (const by of [47, 74, 98]) {
    turnAxisProfile(g, cx, cz, [[by, 4.4], [by + 4, 4.4]], redCopper, 'metal_voxel');
  }
  g.box(cx - 4, 80, cz - 1, cx - 3, 108, cz + 1, deepIron, 'metal_voxel');
  g.box(cx + 3, 80, cz - 1, cx + 4, 108, cz + 1, deepIron, 'metal_voxel');

  // Heavy chamfered dwarven steel block hammerhead framed in red-copper ribs (x = 5..53, y = 108..136, z = 5..29)
  for (let y = 108; y <= 136; y += 1) {
    for (let z = 5; z <= 29; z += 1) {
      for (let x = 5; x <= 53; x += 1) {
        const ey = Math.min(y - 108, 136 - y);
        const ez = Math.min(z - 5, 29 - z);
        const ex = Math.min(x - 5, 53 - x);
        if (ey + ez < 3 || ey + ex < 3 || ex + ez < 3) continue; // crisp 45-degree dwarven chamfers
        const isCopperEdge = (ey <= 2 && ez <= 3) || (ey <= 2 && ex <= 3) || (ex <= 3 && ez <= 3);
        const isStrikeFace = x <= 7 || x >= 51;
        const fn = isStrikeFace ? steelFace : isCopperEdge ? redCopper : darkSteel;
        g.set(x, y, z, fn(x, y, z), 'metal_voxel');
      }
    }
  }
  // Waffle-milled striking studs & recessed glowing golden forge runes on North & South cheeks
  for (const sx of [4, 54]) {
    for (const dy of [115, 122, 129]) {
      for (const dz of [11, 17, 23]) {
        g.box(sx, dy - 1, dz - 1, sx, dy + 1, dz + 1, steelFace, 'metal_voxel');
      }
    }
  }
  for (const rz of [5, 29]) {
    g.box(cx - 10, 116, rz, cx + 10, 128, rz, deepCopper, 'metal_voxel');
    g.box(cx - 7, 119, rz, cx + 7, 125, rz, 0xfbbf24, 'emissive_lamp');
    g.box(cx - 2, 120, rz, cx + 2, 124, rz, deepIron, 'metal_voxel');
  }

  // Top armor-piercing pyramidal copper-collared steel spike (y = 136..149)
  turnAxisProfile(g, cx, cz, [[136, 6.5], [140, 5.0], [149, 1.0]], steelFace, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// 10. c9_wpn_belltower_bronze_ramhammer (钟楼铜撞锤, vs = 0.0078m, ~1.30m)
function buildBelltowerBronzeRamhammerV3(id, ctx) {
  const g = grid(62, 168, 36, 0.0078);
  const cx = 30;
  const cz = 18;
  const brightGold = paint('metal', 0xf2dba0);
  const bellBronze = paint('metal', 0xc99f49);
  const deepBronze = paint('metal', 0x7d5d25);
  const verdigris = paint('metal', 0x4f7d6b);
  const walnut = paint('timber', 0x734c2d);

  // Cast bronze bell-pommel, walnut two-handed shaft with crimson velvet grips & brass collars (y = 0..126)
  turnAxisProfile(g, cx, cz, [[0, 3.0], [6, 6.8], [14, 4.2]], bellBronze, 'metal_voxel');
  sculptWrappedGrip(g, cx, cz, 14, 42, 3.9, 3.4, 0x6e2b26, 0x853530, 0xc99f49);
  turnAxisProfile(g, cx, cz, [[42, 3.7], [58, 3.7]], walnut, 1);
  sculptWrappedGrip(g, cx, cz, 58, 84, 3.9, 3.4, 0x6e2b26, 0x853530, 0xc99f49);
  turnAxisProfile(g, cx, cz, [[84, 3.8], [124, 4.2]], walnut, 1);
  for (const by of [43, 56, 85, 112]) {
    turnAxisProfile(g, cx, cz, [[by, 4.6], [by + 3, 4.6]], bellBronze, 'metal_voxel');
  }

  // Monumental bell-bronze battering-ram head (+X charging ram forehead & spiralling horns, -X fluted beak, y = 123..152)
  g.box(cx - 10, 123, cz - 9, cx + 18, 150, cz + 9, bellBronze, 'metal_voxel');
  g.ellipsoid(cx + 19, 137, cz, 9.0, 12.0, 9.5, bellBronze, 'metal_voxel');
  // Raised sunburst striking boss on +X ram forehead
  g.box(cx + 25, 131, cz - 6, cx + 28, 143, cz + 6, brightGold, 'metal_voxel');
  g.box(cx + 28, 135, cz - 2, cx + 29, 139, cz + 2, 0xf97316, 'emissive_lamp');

  // Twin spiralling verdigris-and-bronze ram horns curling along port & starboard cheeks (z = 3..33)
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + 18, 146, cz + s * 6],
        [cx + 10, 152, cz + s * 13],
        [cx + 1, 141, cz + s * 15],
        [cx + 5, 129, cz + s * 13],
        [cx + 14, 131, cz + s * 11],
      ],
      4.4,
      2.0,
      verdigris,
      'metal_voxel'
    );
  }
  // Rear counterbalanced armor-cracking bronze beak (-X) & top belfry spire finial
  sweepCurve3D(g, [[cx - 9, 138, cz], [cx - 19, 136, cz], [cx - 26, 131, cz]], 6.0, 1.8, deepBronze, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[150, 6.5], [156, 4.5], [165, 1.5]], brightGold, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// 11. c9_wpn_stormquartz_faceted_maul (雷晶八棱锤, vs = 0.0078m, ~1.28m)
function buildStormquartzFacetedMaulV3(id, ctx) {
  const g = grid(62, 166, 32, 0.0078);
  const cx = 31;
  const cz = 16;
  const steelCrown = paint('metal', 0xdce6f2);
  const darkSteel = paint('metal', 0x455061);
  const clockBrass = paint('metal', 0xd6a642);
  const deepBrass = paint('metal', 0x8a641e);
  const rubberWood = paint('timber', 0x6b4e38);
  const violetQuartz = paint('glaze', 0x6d28d9);

  // Brass capacitor butt-cap, insulated rubberwood haft spiralled with copper wire & brass collars (y = 0..122)
  turnAxisProfile(g, cx, cz, [[0, 3.2], [6, 6.8], [12, 4.5]], clockBrass, 'metal_voxel');
  g.box(cx - 2, 4, cz - 7, cx + 2, 8, cz + 7, 0x38bdf8, 'emissive_glass');
  sculptWrappedGrip(g, cx, cz, 13, 46, 3.8, 3.4, 0x4a3830, 0x5e473d, 0xc87438);
  turnAxisProfile(g, cx, cz, [[46, 3.6], [62, 3.6]], rubberWood, 1);
  sculptWrappedGrip(g, cx, cz, 62, 88, 3.8, 3.4, 0x4a3830, 0x5e473d, 0xc87438);
  turnAxisProfile(g, cx, cz, [[88, 3.8], [150, 4.2]], rubberWood, 1);
  g.box(cx - 23, 134, cz - 4, cx + 23, 142, cz + 4, darkSteel, 'metal_voxel');
  for (const by of [47, 60, 89, 114]) {
    turnAxisProfile(g, cx, cz, [[by, 4.8], [by + 3, 4.8]], clockBrass, 'metal_voxel');
  }

  // Faceted octagonal violet-cyan Stormquartz prism core (x = 13..49, y = 122..154, z = 6..26) + crystal spires
  for (let y = 122; y <= 154; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      const octR = 12 - Math.floor(Math.abs(dz) * 0.45);
      if (Math.abs(y - 138) + Math.abs(dz) > 22) continue;
      for (let dx = -18; dx <= 18; dx += 1) {
        if (Math.abs(y - 138) > octR) continue;
        const isCore = Math.abs(y - 138) <= 4 && Math.abs(dz) <= 4;
        g.set(cx + dx, y, cz + dz, isCore ? 0x67e8f9 : violetQuartz(cx + dx, y, cz + dz), isCore ? 'emissive_glass' : 1);
      }
    }
  }
  // Radiating crystal shard terminations crowning the maul (y = 150..164)
  sweepCurve3D(g, [[cx, 148, cz], [cx, 164, cz]], 5.5, 1.2, 0x67e8f9, 'emissive_glass');
  sweepCurve3D(g, [[cx - 6, 148, cz - 3], [cx - 11, 160, cz - 6]], 3.6, 1.0, violetQuartz, 1);
  sweepCurve3D(g, [[cx + 6, 148, cz + 3], [cx + 11, 160, cz + 6]], 3.6, 1.0, violetQuartz, 1);

  // 4 heavy riveted clockwork brass talon claws locking the crystal + forged steel conductor striking faces
  g.box(cx - 7, 119, cz - 11, cx + 7, 155, cz - 9, clockBrass, 'metal_voxel');
  g.box(cx - 7, 119, cz + 9, cx + 7, 155, cz + 11, clockBrass, 'metal_voxel');
  g.box(cx - 14, 119, cz - 6, cx + 14, 123, cz + 6, deepBrass, 'metal_voxel');
  for (const s of [-1, 1]) {
    const fx = cx + s * 22;
    g.box(fx - 3, 127, cz - 8, fx + 3, 149, cz + 8, darkSteel, 'metal_voxel');
    g.box(fx + s * 3, 129, cz - 6, fx + s * 4, 147, cz + 6, steelCrown, 'metal_voxel');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 12. c9_wpn_cragbone_siege_greatmaul (岩骨破城槌, vs = 0.0080m, ~1.38m)
function buildCragboneSiegeGreatmaulV3(id, ctx) {
  const g = grid(66, 174, 38, 0.0080);
  const cx = 33;
  const cz = 19;
  const fossilIvory = paint('ashlar', 0xe8dfc9);
  const fossilOchre = paint('ashlar', 0xb09e7e);
  const blackIron = paint('metal', 0x2b2f38);
  const ironEdge = paint('metal', 0x8e96a3);
  const ironwood = paint('timber', 0x5e432e);

  // Black-iron spike butt, coarse hemp-wrapped ironwood siege haft & iron reinforcement bands (y = 0..124)
  turnAxisProfile(g, cx, cz, [[0, 1.5], [7, 6.2], [13, 4.4]], blackIron, 'metal_voxel');
  sculptWrappedGrip(g, cx, cz, 14, 48, 4.2, 3.8, 0x8c744c, 0x735d3b, 0x453520);
  turnAxisProfile(g, cx, cz, [[48, 4.0], [64, 4.0]], ironwood, 1);
  sculptWrappedGrip(g, cx, cz, 64, 92, 4.2, 3.8, 0x8c744c, 0x735d3b, 0x453520);
  turnAxisProfile(g, cx, cz, [[92, 4.2], [156, 4.8]], ironwood, 1);
  for (const by of [49, 62, 93, 116]) {
    turnAxisProfile(g, cx, cz, [[by, 5.2], [by + 4, 5.2]], blackIron, 'metal_voxel');
  }

  // Colossal petrified behemoth vertebra head (x = 9..57, y = 123..160, z = 6..32) with flanged bone ridges
  for (let x = 9; x <= 57; x += 1) {
    const u = Math.abs(x - cx) / 24;
    const rBell = 11.5 + Math.pow(u, 1.6) * 4.5 - (Math.abs(x - cx) % 7 === 3 ? 1.8 : 0);
    for (let dy = -16; dy <= 16; dy += 1) {
      for (let dz = -15; dz <= 15; dz += 1) {
        if (Math.hypot(dy * 0.92, dz) <= rBell) {
          const fn = Math.abs(dy) + Math.abs(dz) > 16 ? fossilIvory : fossilOchre;
          g.set(x, 141 + dy, cz + dz, fn(x, 141 + dy, cz + dz), 1);
        }
      }
    }
  }
  // Vertebra dorsal neural spine crests crowning the maul (y = 155..171)
  sweepCurve3D(g, [[cx - 10, 154, cz], [cx - 13, 168, cz]], 4.0, 1.6, fossilIvory, 1);
  sweepCurve3D(g, [[cx, 155, cz], [cx, 171, cz]], 4.5, 1.8, fossilIvory, 1);
  sweepCurve3D(g, [[cx + 10, 154, cz], [cx + 13, 168, cz]], 4.0, 1.6, fossilIvory, 1);

  // Cross-strapped heavy black-iron siege harness bands & 4 pyramidal breaching iron teeth on each face
  for (const bx of [cx - 8, cx + 8]) {
    for (let a = 0; a < 360; a += 6) {
      const rad = (a * Math.PI) / 180;
      const py = 141 + Math.round(Math.sin(rad) * 14.5);
      const pz = cz + Math.round(Math.cos(rad) * 13.5);
      g.box(bx - 1, py - 1, pz - 1, bx + 1, py + 1, pz + 1, blackIron, 'metal_voxel');
    }
  }
  for (const s of [-1, 1]) {
    const faceX = cx + s * 25;
    g.box(faceX - 1, 129, cz - 11, faceX + 1, 153, cz + 11, blackIron, 'metal_voxel');
    for (const [oy, oz] of [[-7, -6], [-7, 6], [7, -6], [7, 6]]) {
      sweepCurve3D(
        g,
        [[faceX, 141 + oy, cz + oz], [faceX + s * 6, 141 + oy, cz + oz]],
        3.4,
        1.0,
        ironEdge,
        'metal_voxel'
      );
    }
  }

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// Family 4: Silvermoon Spear, Frostpass Pike, Coral Trident & Red-Iron Halberd
// ============================================================================

// 13. c9_wpn_silvermoon_birch_spear (银月白桦枪, vs = 0.0088m, ~2.25m <= 2.45m)
function buildSilvermoonBirchSpearV3(id, ctx) {
  const g = grid(46, 258, 22, 0.0088);
  const cx = 23;
  const cz = 11;
  const silverEdge = paint('metal', 0xf7fbff);
  const veinsilver = paint('metal', 0xcde0f0);
  const steelMid = paint('metal', 0x8ca3ba);
  const birch = (_x, y, _z) => (y % 19 === 0 ? 0xc2baa8 : 0xebe5d5);
  const emeraldSilk = paint('silk', 0x2f9e6e);
  const goldCord = paint('silk', 0xd4ad46);

  // Veinsilver butt-spike, beeswax white-birch shaft & emerald leather grip wraps (y = 0..186)
  turnAxisProfile(g, cx, cz, [[0, 1.2], [9, 3.6], [17, 2.8]], veinsilver, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[17, 2.5], [184, 2.6]], birch, 1);
  sculptWrappedGrip(g, cx, cz, 56, 86, 3.1, 3.1, 0x2d6949, 0x3b825c, 0xd4ad46);
  sculptWrappedGrip(g, cx, cz, 118, 146, 3.1, 3.1, 0x2d6949, 0x3b825c, 0xd4ad46);

  // Flowing emerald-and-gold silk tassel solidly bound to the spear neck collar (y = 160..186, 100% 6-connected!)
  turnAxisProfile(g, cx, cz, [[180, 3.6], [186, 4.6]], goldCord, 1);
  for (const [dx, dz, len] of [[-4, 2, 22], [4, -2, 20], [-2, -4, 19], [3, 4, 21]]) {
    sweepCurve3D(
      g,
      [
        [cx + Math.sign(dx) * 2, 183, cz + Math.sign(dz) * 2],
        [cx + dx, 173, cz + dz],
        [cx + Math.round(dx * 0.8), 183 - len, cz + Math.round(dz * 0.8)],
      ],
      1.9,
      1.2,
      emeraldSilk,
      1
    );
  }

  // Twin sweeping crescent-moon veinsilver wing lugs & glowing moonstone boss (y = 185..200, x = cx ± 17, z = cz ± 6)
  g.box(cx - 4, 185, cz - 6, cx + 4, 196, cz + 6, veinsilver, 'metal_voxel');
  g.box(cx - 2, 188, cz - 7, cx + 2, 193, cz + 7, 0x99f6e4, 'emissive_glass');
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 3, 189, cz],
        [cx + s * 12, 192, cz],
        [cx + s * 18, 201, cz],
      ],
      2.6,
      1.3,
      veinsilver,
      'metal_voxel'
    );
  }

  // Long willow-leaf veinsilver spearhead with raised central silver midrib (y = 195..256)
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 195,
    y1: 256,
    halfWFn: (t) => Math.max(0, Math.sin(Math.pow(t, 0.72) * Math.PI) * 8.5),
    halfZMax: 3,
    edgeFn: silverEdge,
    bevelFn: veinsilver,
    coreFn: steelMid,
    fullerFn: steelMid,
    ridgeFn: silverEdge,
    fullerStart: 0.9,
    fullerEnd: 0.95,
    ridgeEnd: 0.92,
  });

  return finalizeWeaponV3(id, g, ctx);
}

// 14. c9_wpn_frostpass_armorbreak_pike (霜关破甲枪, vs = 0.0090m, ~2.50m <= 2.65m)
function buildFrostpassArmorbreakPikeV3(id, ctx) {
  const g = grid(40, 256, 40, 0.0096);
  const cx = 20;
  const cz = 20;
  const frostEdge = paint('metal', 0xedf4fc);
  const coldSteel = paint('metal', 0xaec2d6);
  const darkIron = paint('metal', 0x3b4859);
  const brass = paint('metal', 0xb88b4a);
  const ironwood = paint('timber', 0x665141);

  // Flanged iron butt-shoe & reinforced ironwood lance shaft (y = 0..176)
  turnAxisProfile(g, cx, cz, [[0, 1.2], [10, 4.0], [18, 3.0]], darkIron, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[18, 2.7], [160, 3.0]], ironwood, 1);
  sculptWrappedGrip(g, cx, cz, 52, 82, 3.4, 3.4, 0x45322a, 0x573f35, 0x241915);
  sculptWrappedGrip(g, cx, cz, 116, 146, 3.4, 3.4, 0x45322a, 0x573f35, 0x241915);
  for (const by of [50, 83, 114, 147]) {
    turnAxisProfile(g, cx, cz, [[by, 3.8], [by + 2, 3.8]], brass, 'metal_voxel');
  }

  // Flared octagonal cold-steel & brass vamplate hand-guard shield (y = 160..180, r = 15 in X & Z!)
  turnAxisProfile(g, cx, cz, [[158, 4.2], [162, 15.0], [165, 14.5], [174, 7.5], [180, 4.8]], coldSteel, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[161, 15.4], [163, 15.4]], brass, 'metal_voxel');
  g.box(cx - 2, 168, cz - 10, cx + 2, 173, cz + 10, 0x60a5fa, 'emissive_glass');

  // Four-ribbed cruciform armor-piercing diamond pike spike (y = 180..254)
  for (let y = 180; y <= 254; y += 1) {
    const t = (y - 180) / 74;
    const arm = Math.max(0, Math.round((1 - Math.pow(t, 0.88)) * 7.5));
    const core = Math.max(0, Math.round((1 - t) * 3.2));
    if (arm === 0) {
      g.set(cx, y, cz, frostEdge(cx, y, cz), 'metal_voxel');
      continue;
    }
    g.box(cx - core, y, cz - core, cx + core, y, cz + core, darkIron, 'metal_voxel');
    g.box(cx - arm, y, cz - 1, cx + arm, y, cz + 1, coldSteel, 'metal_voxel');
    g.box(cx - 1, y, cz - arm, cx + 1, y, cz + arm, coldSteel, 'metal_voxel');
    g.set(cx - arm, y, cz, frostEdge(cx - arm, y, cz), 'metal_voxel');
    g.set(cx + arm, y, cz, frostEdge(cx + arm, y, cz), 'metal_voxel');
    g.set(cx, y, cz - arm, frostEdge(cx, y, cz - arm), 'metal_voxel');
    g.set(cx, y, cz + arm, frostEdge(cx, y, cz + arm), 'metal_voxel');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 15. c9_wpn_coral_tidepart_trident (珊瑚分水戟, vs = 0.0088m, ~2.24m <= 2.40m)
function buildCoralTidepartTridentV3(id, ctx) {
  const g = grid(52, 256, 20, 0.0088);
  const cx = 26;
  const cz = 10;
  const goldEdge = paint('metal', 0xf5e8c8);
  const seaBronze = paint('metal', 0xd6b05c);
  const seaPatina = paint('metal', 0x3b8579);
  const ebony = paint('timber', 0x362822);
  const redCoral = paint('glaze', 0xe11d48);

  // Patinated sea-bronze anchor butt-finial & rayskin-wrapped ebony shaft (y = 0..182)
  turnAxisProfile(g, cx, cz, [[0, 1.5], [7, 4.2], [15, 2.8]], seaBronze, 'metal_voxel');
  for (const s of [-1, 1]) {
    sweepCurve3D(g, [[cx, 5, cz], [cx + s * 6, 10, cz]], 1.8, 1.1, seaPatina, 'metal_voxel');
  }
  turnAxisProfile(g, cx, cz, [[15, 2.5], [180, 2.7]], ebony, 1);
  sculptWrappedGrip(g, cx, cz, 56, 86, 3.2, 3.2, 0x283c47, 0x36505e, 0x76b5ad);
  sculptWrappedGrip(g, cx, cz, 118, 146, 3.2, 3.2, 0x283c47, 0x36505e, 0x76b5ad);

  // Wave-crest sea-bronze trident yoke inlaid with branching red coral (y = 180..198, z = cz ± 6)
  g.box(cx - 5, 180, cz - 6, cx + 5, 195, cz + 6, seaBronze, 'metal_voxel');
  g.box(cx - 2, 184, cz - 7, cx + 2, 191, cz + 7, 0xff5e57, 'emissive_lamp');
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 4, 186, cz],
        [cx + s * 14, 188, cz],
        [cx + s * 19, 196, cz],
        [cx + s * 19, 244, cz],
      ],
      2.6,
      1.1,
      seaBronze,
      'metal_voxel'
    );
    // Harpoon barbs & branching crimson coral inlays on outer tines
    sweepCurve3D(g, [[cx + s * 19, 236, cz], [cx + s * 23, 227, cz]], 1.8, 0.9, goldEdge, 'metal_voxel');
    sweepCurve3D(g, [[cx + s * 18, 218, cz], [cx + s * 13, 211, cz]], 1.7, 0.9, seaPatina, 'metal_voxel');
    sweepCurve3D(g, [[cx + s * 10, 190, cz + 2], [cx + s * 14, 200, cz + 3]], 1.6, 1.0, redCoral, 1);
    sweepCurve3D(g, [[cx + s * 10, 190, cz - 2], [cx + s * 14, 200, cz - 3]], 1.6, 1.0, redCoral, 1);
  }

  // Tall central barbed sea-bronze spear tine (y = 194..254)
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 194,
    y1: 254,
    halfWFn: (t) => (t < 0.72 ? 5.2 - t * 1.2 : Math.max(0, ((1 - t) / 0.28) * 4.4)),
    halfZMax: 2,
    edgeFn: goldEdge,
    bevelFn: seaBronze,
    coreFn: seaPatina,
    fullerFn: seaPatina,
    ridgeFn: seaBronze,
  });
  for (const s of [-1, 1]) {
    sweepCurve3D(g, [[cx + s * 4, 240, cz], [cx + s * 8, 231, cz]], 1.7, 0.9, goldEdge, 'metal_voxel');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 16. c9_wpn_rediron_flamegrain_halberd (赤铁火纹戟, vs = 0.0088m, ~2.40m <= 2.55m)
function buildRedironFlamegrainHalberdV3(id, ctx) {
  const g = grid(58, 256, 20, 0.0094);
  const cx = 25;
  const cz = 10;
  const whiteEdge = paint('metal', 0xf4eee8);
  const redIron = paint('metal', 0xd4582a);
  const deepFlame = paint('metal', 0x873014);
  const darkIron = paint('metal', 0x383230);
  const brass = paint('metal', 0xc99c3c);
  const ashPole = paint('timber', 0xa88a62);

  // Brass-and-iron butt-spike, seasoned ash pole & iron langet straps (y = 0..218)
  turnAxisProfile(g, cx, cz, [[0, 1.2], [9, 3.8], [16, 2.8]], brass, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[16, 2.6], [202, 2.8]], ashPole, 1);
  sculptWrappedGrip(g, cx, cz, 54, 84, 3.2, 3.2, 0x523224, 0x69402e, 0xc99c3c);
  sculptWrappedGrip(g, cx, cz, 114, 144, 3.2, 3.2, 0x523224, 0x69402e, 0xc99c3c);
  g.box(cx - 3, 148, cz - 1, cx + 3, 202, cz + 1, darkIron, 'metal_voxel');
  g.box(cx - 1, 148, cz - 3, cx + 1, 202, cz + 3, darkIron, 'metal_voxel');

  // Brass halberd socket block (y = 164..206, z = cz ± 6)
  g.box(cx - 4, 164, cz - 6, cx + 4, 206, cz + 6, brass, 'metal_voxel');
  g.box(cx - 2, 182, cz - 7, cx + 2, 190, cz + 7, 0xf97316, 'emissive_lamp');

  // Wide crescent flame-Damascus axe blade on +X (x = cx + 4..cx + 28, y = 156..214)
  for (let y = 156; y <= 214; y += 1) {
    const u = (y - 185) / 29; // -1..+1
    const outerX = cx + Math.round(21 + u * u * 7);
    const innerX = Math.abs(y - 174) <= 5 || Math.abs(y - 196) <= 5 ? cx + 3 : cx + 11;
    for (let x = innerX; x <= outerX; x += 1) {
      const fromEdge = outerX - x;
      const flameWave = Math.sin(y * 0.28 + x * 0.35) > 0;
      if (fromEdge === 0) {
        g.set(x, y, cz, whiteEdge(x, y, cz), 'metal_voxel');
      } else if (fromEdge <= 3) {
        g.box(x, y, cz - 1, x, y, cz + 1, whiteEdge, 'metal_voxel');
      } else {
        g.box(x, y, cz - 2, x, y, cz + 2, flameWave ? redIron : deepFlame, 'metal_voxel');
      }
    }
  }

  // Rear downward-curving armor-piercing fluke beak (-X) & tall top thrusting pike spike (y = 220..272)
  sweepCurve3D(
    g,
    [
      [cx - 3, 192, cz],
      [cx - 14, 188, cz],
      [cx - 21, 177, cz],
    ],
    3.6,
    1.2,
    redIron,
    'metal_voxel'
  );
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 204,
    y1: 254,
    halfWFn: (t) => (t < 0.70 ? 5.5 - t * 1.2 : Math.max(0, ((1 - t) / 0.30) * 4.6)),
    halfZMax: 2,
    edgeFn: whiteEdge,
    bevelFn: redIron,
    coreFn: darkIron,
    fullerFn: deepFlame,
    ridgeFn: redIron,
  });

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// Family 5 (Part 1 First 2 Axes): Highland Twinblade Greataxe & Northmarch Wolftooth Axe
// ============================================================================

// 17. c9_wpn_highland_twinblade_greataxe (山国双刃斧, vs = 0.0078m, ~1.37m)
function buildHighlandTwinbladeGreataxeV3(id, ctx) {
  const g = grid(70, 178, 20, 0.0078);
  const cx = 35;
  const cz = 10;
  const brightEdge = paint('metal', 0xf2f6fa);
  const steelBevel = paint('metal', 0xc2cbd6);
  const blackSteel = paint('metal', 0x353b45);
  const brass = paint('metal', 0xdfb044);
  const oakHaft = paint('timber', 0x8c663e);

  // Square brass mountain-block pommel, seasoned oak two-handed haft & leather wraps (y = 0..160)
  g.box(cx - 5, 0, cz - 5, cx + 5, 12, cz + 5, brass, 'metal_voxel');
  sculptWrappedGrip(g, cx, cz, 12, 46, 3.8, 3.2, 0x5e3a24, 0x73482d, 0x331e12);
  turnAxisProfile(g, cx, cz, [[46, 3.5], [64, 3.5]], oakHaft, 1);
  sculptWrappedGrip(g, cx, cz, 64, 94, 3.8, 3.2, 0x5e3a24, 0x73482d, 0x331e12);
  turnAxisProfile(g, cx, cz, [[94, 3.7], [158, 4.0]], oakHaft, 1);

  // Central riveted brass-and-steel axe socket boss (y = 114..156, z = cz ± 6) + top spear finial (y = 156..176)
  g.box(cx - 5, 114, cz - 6, cx + 5, 156, cz + 6, brass, 'metal_voxel');
  g.box(cx - 2, 132, cz - 7, cx + 2, 138, cz + 7, 0xef4444, 'emissive_glass');
  turnAxisProfile(g, cx, cz, [[156, 4.8], [162, 3.2], [176, 1.0]], brightEdge, 'metal_voxel');

  // Symmetrical double-bitted crescent highland axe wings inlaid with brass mountain chevrons (x = 4..66, y = 104..166)
  for (const s of [-1, 1]) {
    for (let y = 104; y <= 166; y += 1) {
      const u = (y - 135) / 31; // -1..+1
      const outerD = Math.round(23 + u * u * 8);
      const cutout = Math.abs(u) > 0.24 && Math.abs(u) < 0.72;
      const innerD = cutout ? 11 : 4;
      for (let d = innerD; d <= outerD; d += 1) {
        const px = cx + s * d;
        const fromEdge = outerD - d;
        const isChevron = Math.abs((d - 13) - Math.abs(y - 135) * 0.35) <= 1.4;
        if (fromEdge === 0) {
          g.set(px, y, cz, brightEdge(px, y, cz), 'metal_voxel');
        } else if (fromEdge <= 4) {
          g.box(px, y, cz - 1, px, y, cz + 1, steelBevel, 'metal_voxel');
        } else if (isChevron) {
          g.box(px, y, cz - 3, px, y, cz + 3, brass, 'metal_voxel');
        } else {
          g.box(px, y, cz - 2, px, y, cz + 2, blackSteel, 'metal_voxel');
        }
      }
    }
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 18. c9_wpn_northmarch_wolftooth_axe (北境狼牙斧, vs = 0.0064m, ~0.90m)
function buildNorthmarchWolftoothAxeV3(id, ctx) {
  const g = grid(52, 142, 20, 0.0064);
  const cx = 22;
  const cz = 10;
  const frostEdge = paint('metal', 0xebf2f7);
  const paleSteel = paint('metal', 0xb8c6d4);
  const darkIron = paint('metal', 0x3b4552);
  const wolfBone = paint('ashlar', 0xe8e2d3);
  const winterFur = (_x, y, z) => (((y + z) % 3 === 0) ? 0xd6d1c7 : 0x8c857b);
  const ashWood = paint('timber', 0x8f6b46);

  // Carved wolf-fang bone pommel, curved ash haft & thick shaggy winter wolf-fur hand-cuff (y = 0..136)
  sweepCurve3D(g, [[cx - 4, 1, cz], [cx, 8, cz]], 3.6, 4.2, wolfBone, 1);
  sculptWrappedGrip(g, cx, cz, 9, 34, 3.8, 3.1, 0x4d3624, 0x634630, 0x291c12);
  // Shaggy winter wolf-fur cuff above grip (y = 34..54, r = 6.2 -> Z = 13 cells >= 8!)
  turnAxisProfile(g, cx, cz, [[34, 5.2], [44, 6.4], [54, 5.0]], winterFur, 1);
  turnAxisProfile(g, cx, cz, [[54, 3.5], [134, 3.8]], ashWood, 1);
  turnAxisProfile(g, cx, cz, [[134, 4.5], [140, 2.0]], wolfBone, 1);

  // Bearded shield-hooking axe blade (+X, dropping down to y = 78!) + carved white bone wolf-tooth back-spine (-X)
  g.box(cx - 5, 102, cz - 5, cx + 5, 134, cz + 5, darkIron, 'metal_voxel');
  g.box(cx - 2, 114, cz - 6, cx + 2, 122, cz + 6, 0x38bdf8, 'emissive_glass');

  for (let y = 78; y <= 136; y += 1) {
    const t = (y - 78) / 58; // 0 at lower beard hook, 1 at top horn
    const outerX = cx + Math.round(18 + Math.pow(t - 0.35, 2) * 14);
    const innerX = y < 104 ? cx + Math.round(10 + ((104 - y) / 26) * 5) : cx + 4;
    for (let x = innerX; x <= outerX; x += 1) {
      const fromEdge = outerX - x;
      if (fromEdge === 0) {
        g.set(x, y, cz, frostEdge(x, y, cz), 'metal_voxel');
      } else if (fromEdge <= 3) {
        g.box(x, y, cz - 1, x, y, cz + 1, paleSteel, 'metal_voxel');
      } else {
        g.box(x, y, cz - 2, x, y, cz + 2, darkIron, 'metal_voxel');
      }
    }
  }

  // Riveted white beast-bone spine brace & 3 jagged wolf-tooth spikes on -X (y = 102..134)
  g.box(cx - 9, 103, cz - 3, cx - 4, 133, cz + 3, wolfBone, 1);
  for (const sy of [108, 118, 128]) {
    sweepCurve3D(g, [[cx - 8, sy, cz], [cx - 16, sy - 3, cz]], 2.6, 0.9, wolfBone, 1);
  }

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// Part 1 Registry (18 Entries), Precomputed Measured Spans & Entry Upgrader
// ============================================================================

export const PART1_PROVENANCE_WEAPON_SPECS = Object.freeze({
  c9_wpn_dawn_giltridge_longsword: Object.freeze({ vs: 0.0064, build: buildDawnGiltridgeLongswordV3 }),
  c9_wpn_verdant_hollow_rapierblade: Object.freeze({ vs: 0.0062, build: buildVerdantHollowRapierbladeV3 }),
  c9_wpn_frostridge_cold_broadsword: Object.freeze({ vs: 0.0064, build: buildFrostridgeColdBroadswordV3 }),
  c9_wpn_redbronze_smelt_greatsword: Object.freeze({ vs: 0.0078, build: buildRedbronzeSmeltGreatswordV3 }),
  c9_wpn_greysail_naval_cutlass: Object.freeze({ vs: 0.0060, build: buildGreysailNavalCutlassV3 }),
  c9_wpn_dunesea_gilt_shamshir: Object.freeze({ vs: 0.0062, build: buildDuneseaGiltShamshirV3 }),
  c9_wpn_woodshadow_twin_huntknife: Object.freeze({ vs: 0.0058, build: buildWoodshadowTwinHuntknifeV3 }),
  c9_wpn_obsidian_rift_cleaver: Object.freeze({ vs: 0.0065, build: buildObsidianRiftCleaverV3 }),
  c9_wpn_copperanvil_runic_blockhammer: Object.freeze({ vs: 0.0072, build: buildCopperanvilRunicBlockhammerV3 }),
  c9_wpn_belltower_bronze_ramhammer: Object.freeze({ vs: 0.0078, build: buildBelltowerBronzeRamhammerV3 }),
  c9_wpn_stormquartz_faceted_maul: Object.freeze({ vs: 0.0078, build: buildStormquartzFacetedMaulV3 }),
  c9_wpn_cragbone_siege_greatmaul: Object.freeze({ vs: 0.0080, build: buildCragboneSiegeGreatmaulV3 }),
  c9_wpn_silvermoon_birch_spear: Object.freeze({ vs: 0.0088, build: buildSilvermoonBirchSpearV3 }),
  c9_wpn_frostpass_armorbreak_pike: Object.freeze({ vs: 0.0096, build: buildFrostpassArmorbreakPikeV3 }),
  c9_wpn_coral_tidepart_trident: Object.freeze({ vs: 0.0088, build: buildCoralTidepartTridentV3 }),
  c9_wpn_rediron_flamegrain_halberd: Object.freeze({ vs: 0.0094, build: buildRedironFlamegrainHalberdV3 }),
  c9_wpn_highland_twinblade_greataxe: Object.freeze({ vs: 0.0078, build: buildHighlandTwinbladeGreataxeV3 }),
  c9_wpn_northmarch_wolftooth_axe: Object.freeze({ vs: 0.0064, build: buildNorthmarchWolftoothAxeV3 }),
});

export const PART1_PROVENANCE_MEASURED_SPANS = Object.freeze({
  "c9_wpn_dawn_giltridge_longsword": [
    55,
    192,
    15
  ],
  "c9_wpn_verdant_hollow_rapierblade": [
    51,
    192,
    25
  ],
  "c9_wpn_frostridge_cold_broadsword": [
    49,
    184,
    15
  ],
  "c9_wpn_redbronze_smelt_greatsword": [
    61,
    208,
    17
  ],
  "c9_wpn_greysail_naval_cutlass": [
    31,
    162,
    23
  ],
  "c9_wpn_dunesea_gilt_shamshir": [
    48,
    168,
    15
  ],
  "c9_wpn_woodshadow_twin_huntknife": [
    43,
    141,
    15
  ],
  "c9_wpn_obsidian_rift_cleaver": [
    27,
    166,
    15
  ],
  "c9_wpn_copperanvil_runic_blockhammer": [
    51,
    150,
    25
  ],
  "c9_wpn_belltower_bronze_ramhammer": [
    57,
    166,
    36
  ],
  "c9_wpn_stormquartz_faceted_maul": [
    53,
    166,
    23
  ],
  "c9_wpn_cragbone_siege_greatmaul": [
    65,
    173,
    31
  ],
  "c9_wpn_silvermoon_birch_spear": [
    39,
    256,
    15
  ],
  "c9_wpn_frostpass_armorbreak_pike": [
    31,
    255,
    31
  ],
  "c9_wpn_coral_tidepart_trident": [
    47,
    255,
    15
  ],
  "c9_wpn_rediron_flamegrain_halberd": [
    51,
    255,
    15
  ],
  "c9_wpn_highland_twinblade_greataxe": [
    63,
    177,
    15
  ],
  "c9_wpn_northmarch_wolftooth_axe": [
    41,
    141,
    13
  ]
});

const _part1SpanCache = new Map();

function resolvePart1WeaponSpan(id, spec) {
  if (PART1_PROVENANCE_MEASURED_SPANS[id]) return PART1_PROVENANCE_MEASURED_SPANS[id];
  if (_part1SpanCache.has(id)) return _part1SpanCache.get(id);
  const h = spec.build(id, {});
  const b = h.bounds;
  const span = Object.freeze([
    Math.round((b.max.x - b.min.x) / spec.vs),
    Math.round((b.max.y - b.min.y) / spec.vs),
    Math.round((b.max.z - b.min.z) / spec.vs),
  ]);
  h.dispose();
  _part1SpanCache.set(id, span);
  return span;
}

export function upgradePart1ProvenanceWeaponEntry(entry) {
  const spec = PART1_PROVENANCE_WEAPON_SPECS[entry.id];
  if (!spec) return entry;
  const span = resolvePart1WeaponSpan(entry.id, spec);
  return upgrade(entry, spec.build, spec.vs, span);
}
