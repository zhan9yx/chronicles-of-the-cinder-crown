/**
 * @file src/content/packs/buildings_civic/regional_guild_and_enclaves/reg_enc_ironthorn_border_watchkeep.js
 * Marches of Ironthorn Border Watchkeep (`white_horn_foothills` / `alpine_frost_ridge`).
 *
 * Sculpted at VS = 0.0625m (16 voxels per meter, ~6.8m x 6.4m x 8.8m tall):
 * battered ashlar granite base with corner buttress quoins and iron tie-plates,
 * spiked outer timber-barricade apron with iron-tipped stakes, overhanging
 * timber-and-iron machicolation gallery on stepped corbels, arrow-slits with hinged
 * shutters and warm hearth glow, steep snow-dusted dark-slate roof with iron lightning
 * spike, and bold crimson-iron swallow-tail banner pole.
 *
 * Strict contract: zero Three imports, explicit semantic materials only, zero static water,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_enc_ironthorn_border_watchkeep';
export const VOXEL_SIZE_METERS = 0.0625;
export const BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'white_horn_foothills';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'snow',
  'soil',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 53) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0) {
      const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
      g.set(px, py, pz, col, matKey);
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(px + dx, py + dy, pz + dz) : colorOrFn;
          g.set(px + dx, py + dy, pz + dz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  let safety = 512;
  while ((ix !== tx || iy !== ty || iz !== tz) && safety > 0) {
    safety -= 1;
    const dx = tx - ix;
    const dy = ty - iy;
    const dz = tz - iz;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const adz = Math.abs(dz);
    if (ady >= adx && ady >= adz) iy += Math.sign(dy);
    else if (adx >= adz) ix += Math.sign(dx);
    else iz += Math.sign(dz);
    stamp(ix, iy, iz);
  }
}

function drawBarricadeStake(g, bx, by, bz, dxOut, dzOut, len, timberFn, ironFn) {
  const tipX = Math.round(bx + dxOut * len * 0.72);
  const tipY = Math.round(by + len * 0.78);
  const tipZ = Math.round(bz + dzOut * len * 0.72);
  // Thick timber base shaft anchored solidly at ground
  const midX = Math.round(bx + dxOut * len * 0.42);
  const midY = Math.round(by + len * 0.46);
  const midZ = Math.round(bz + dzOut * len * 0.42);
  drawLine6(g, bx, by, bz, midX, midY, midZ, timberFn, 'timber', 1.0);
  // Iron collar band mid-shaft
  g.ellipsoid(midX, midY, midZ, 1.35, 1.0, 1.35, ironFn, 'iron');
  // Sharpened iron-shod spear tip
  drawLine6(g, midX, midY, midZ, tipX, tipY, tipZ, (x, y, z) => (y > tipY - 3 ? 0x626b75 : timberFn(x, y, z)), 'forged_metal', 0);
}

function drawArrowSlitWindow(g, wx, wy, wz, axis, dir, basaltFn, timberFn, ironFn, glowFn) {
  // axis === 'z' -> front/rear wall (normal along Z), axis === 'x' -> side wall (normal along X)
  const setLocal = (u, v, d, col, mat) => {
    if (axis === 'z') g.set(wx + u, wy + v, wz + dir * d, col, mat);
    else g.set(wx + dir * d, wy + v, wz + u, col, mat);
  };
  const clearLocal = (u0, v0, d0, u1, v1, d1) => {
    if (axis === 'z') g.clearBox(wx + u0, wy + v0, wz + dir * d0, wx + u1, wy + v1, wz + dir * d1);
    else g.clearBox(wx + dir * d0, wy + v0, wz + u0, wx + dir * d1, wy + v1, wz + u1);
  };
  // Deep carved recess
  clearLocal(-2, -6, -4, 2, 7, 1);
  // Solid basalt sill & lintel extending inward to seat the glow backing!
  for (let u = -3; u <= 3; u += 1) {
    for (let d = -4; d <= 1; d += 1) {
      setLocal(u, -7, d, basaltFn(wx + u, wy - 7, wz + d), 'stone');
      setLocal(u, 8, d, basaltFn(wx + u, wy + 8, wz + d), 'stone');
    }
  }
  // Vertical stone arrow-slit cheeks narrowing to crisp vertical slot
  for (let v = -6; v <= 7; v += 1) {
    for (const s of [-2, 2]) {
      setLocal(s, v, -1, basaltFn(wx + s, wy + v, wz), 'stone');
      setLocal(s, v, 0, basaltFn(wx + s, wy + v, wz), 'stone');
    }
    // Warm amber watchfire light seated on solid sill v=-6..-5!
    for (let u = -1; u <= 1; u += 1) {
      setLocal(u, v, -3, glowFn(wx + u, wy + v, wz), 'emissive_rune');
    }
    // Central horizontal cross-slot bar for classic medieval crosslet arrow-slit
    if (v !== 1) {
      setLocal(-1, v, 0, basaltFn(wx - 1, wy + v, wz), 'stone');
      setLocal(1, v, 0, basaltFn(wx + 1, wy + v, wz), 'stone');
    }
  }
  // Hinged open timber-and-iron storm shutters flanking the slit!
  for (const s of [-1, 1]) {
    for (let v = -6; v <= 7; v += 1) {
      for (let w = 0; w <= 3; w += 1) {
        const u = s * (3 + w);
        const isStrap = v === -3 || v === 4;
        setLocal(u, v, 1, isStrap ? ironFn(wx + u, wy + v, wz) : timberFn(wx + u, wy + v, wz), isStrap ? 'iron' : 'timber');
      }
    }
  }
}

function buildGrid() {
  const dimX = 124;
  const dimY = 154;
  const dimZ = 116;
  const cx = 62;
  const cz = 58;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Marches of Ironthorn alpine fortress material painters
  const graniteXY = paint('ashlar', 0x6f7175, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.045 });
  const graniteZY = paint('ashlar', 0x686a6e, { plane: 'zy', courseH: 5, blockW: 10, mortar: true, variance: 0.045 });
  const graniteXZ = paint('ashlar', 0x727477, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.04 });
  const basaltXY = paint('ashlar', 0x42444a, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.04 });
  const timberXY = paint('timber', 0x4e3b2d, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.045 });
  const timberZY = paint('timber', 0x473528, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.045 });
  const slateXZ = paint('tile', 0x2c3540, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.04 });
  const slateXY = paint('tile', 0x303945, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.04 });
  const ironFn = paint('metal', 0x353940, { variance: 0.04 });
  const steelFn = paint('metal', 0x6c7582, { variance: 0.04 });
  const brassFn = paint('metal', 0xc29c4c, { variance: 0.04 });
  const snowFn = paint('plaster', 0xd6dee6, { plane: 'xz', variance: 0.03 });
  const frostSoil = paint('plaster', 0x4a433c, { plane: 'xz', variance: 0.05 });
  const crimsonCloth = paint('silk', 0x8d1f25, { variance: 0.035 });
  const watchGlow = (x, y, z) => (hash3(x, y, z, 67) > 0.45 ? 0xffd070 : 0xff9b38);

  const wallTone = (x, y, z, axis = 'xy') => {
    const b = axis === 'zy' ? graniteZY(x, y, z) : axis === 'xz' ? graniteXZ(x, y, z) : graniteXY(x, y, z);
    if (y < 14) return lerpColorHex(b, basaltXY(x, y, z), clamp((14 - y) / 14, 0, 1) * 0.55);
    return b;
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded Cobbled Apron & Spiked Timber-Barricade Perimeter (109 x 102 vox)
  // ---------------------------------------------------------------------------
  const apronX0 = 8;
  const apronX1 = 116; // 109 vox = 6.8125m
  const apronZ0 = 7;
  const apronZ1 = 108; // 102 vox = 6.375m

  for (let z = apronZ0; z <= apronZ1; z += 1) {
    for (let x = apronX0; x <= apronX1; x += 1) {
      const ex = Math.min(x - apronX0, apronX1 - x);
      const ez = Math.min(z - apronZ0, apronZ1 - z);
      if (ex + ez < 11) continue;

      const edge = Math.min(ex, ez);
      const inCauseway = x >= 50 && x <= 74 && z >= 82;
      const inOuterFrost = edge < 5 && !inCauseway;
      const topY = inOuterFrost ? 0 : inCauseway ? 1 : 2;
      for (let y = 0; y <= topY; y += 1) {
        if (inOuterFrost) {
          const driftWave = Math.sin(x * 0.12 + z * 0.08) + Math.cos(z * 0.14 - x * 0.07);
          const isSnow = driftWave > 0.28 || (z < cz - 24 && driftWave > -0.35);
          g.set(x, y, z, isSnow ? snowFn(x, y, z) : frostSoil(x, y, z), isSnow ? 'snow' : 'soil');
        } else {
          g.set(x, y, z, wallTone(x, y, z, 'xz'), y === topY ? 'ashlar' : 'stone');
        }
      }
      // Smooth windward snowbanks clinging against the perimeter curb edge
      const curbDrift = Math.sin(x * 0.16 - z * 0.12) + Math.cos(z * 0.18 + x * 0.09);
      if (edge >= 5 && edge <= 8 && !inCauseway && curbDrift > 0.72) {
        g.set(x, 3, z, snowFn(x, 3, z), 'snow');
      }
    }
  }

  // Low fortified stone curb wall & angled spiked timber stakes around perimeter
  const stakes = [
    // Front-left barricade wing
    [22, 92, -0.5, 1.0], [31, 93, -0.25, 1.0], [40, 94, 0.0, 1.0], [46, 94, 0.15, 0.9],
    // Front-right barricade wing (skip center entrance x=50..74)
    [78, 94, -0.15, 0.9], [85, 94, 0.1, 1.0], [94, 93, 0.35, 1.0], [102, 91, 0.65, 1.0],
    // Left flank
    [19, 80, -1.0, 0.3], [19, 68, -1.0, 0.0], [19, 56, -1.0, 0.0], [19, 44, -1.0, -0.2], [20, 32, -0.9, -0.5],
    // Right flank
    [105, 80, 1.0, 0.3], [105, 68, 1.0, 0.0], [105, 56, 1.0, 0.0], [105, 44, 1.0, -0.2], [104, 32, 0.9, -0.5],
    // Rear flank
    [32, 19, -0.3, -1.0], [45, 18, 0.0, -1.0], [62, 18, 0.0, -1.0], [79, 18, 0.0, -1.0], [92, 19, 0.3, -1.0],
  ];
  for (const [sx, sz, dx, dz] of stakes) {
    // Low stone anchor footing under each stake
    g.box(sx - 2, 1, sz - 2, sx + 2, 4, sz + 2, basaltXY, 'stone');
    drawBarricadeStake(g, sx, 4, sz, dx, dz, 17, timberXY, ironFn);
  }
  // Horizontal timber tie-rail chaining barricade wings into a continuous palisade
  drawLine6(g, 20, 9, 92, 46, 9, 94, timberXY, 'timber', 0.9);
  drawLine6(g, 78, 9, 94, 102, 9, 91, timberXY, 'timber', 0.9);
  drawLine6(g, 19, 9, 32, 19, 9, 80, timberZY, 'timber', 0.9);
  drawLine6(g, 105, 9, 32, 105, 9, 80, timberZY, 'timber', 0.9);
  drawLine6(g, 32, 9, 19, 92, 9, 19, timberXY, 'timber', 0.9);

  // Garrison supply crate & stacked firewood tucked beside front threshold apron
  g.box(34, 3, 81, 42, 9, 87, timberXY, 'timber');
  g.box(34, 9, 81, 42, 9, 87, ironFn, 'iron');
  g.box(38, 3, 81, 38, 9, 87, ironFn, 'iron');
  g.box(80, 3, 82, 88, 6, 86, (x, y, z) => ((y & 1) === 0 ? timberXY(x, y, z) : shadeColorHex(timberXY(x, y, z), 0.76)), 'timber');

  // ---------------------------------------------------------------------------
  // 2. Battered Ashlar Granite Base (y = 0..48) & Mid Shaft (y = 49..76)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 76; y += 1) {
    const isBattered = y <= 48;
    const taper = isBattered ? (y / 48) * 5.0 : 5.0;
    const hx = Math.round(31 - taper); // base halfX = 31 (63 vox) -> shaft 26 (53 vox)
    const hz = Math.round(29 - taper); // base halfZ = 29 (59 vox) -> shaft 24 (49 vox)
    const x0 = cx - hx;
    const x1 = cx + hx;
    const z0 = cz - hz;
    const z1 = cz + hz;
    const isBelt = y === 48 || y === 49 || y === 75;

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dxE = Math.min(x - x0, x1 - x);
        const dzE = Math.min(z - z0, z1 - z);
        const isShell = dxE <= 3 || dzE <= 3 || y <= 3 || y === 48;
        if (!isShell) continue;
        // Bold alternating long-short corner quoins
        const isCorner = dxE <= 5 && dzE <= 5;
        const quoinStep = Math.floor(y / 5) & 1;
        const isQuoin = isCorner && ((quoinStep === 0 && dxE <= 1) || (quoinStep === 1 && dzE <= 1));
        const axis = dzE <= dxE ? 'xy' : 'zy';
        let col = isBelt ? basaltXY(x, y, z) : wallTone(x, y, z, axis);
        if (isQuoin && !isBelt) col = shadeColorHex(col, 1.12);
        g.set(x, y, z, col, isBelt ? 'stone' : 'ashlar');
      }
    }
    // Iron X-shaped anchor tie-plates on mid-shaft faces
    if (y === 60) {
      for (const s of [-1, 1]) {
        g.box(cx + s * 13, 58, z1 + 1, cx + s * 14, 62, z1 + 1, ironFn, 'iron');
        g.box(cx + s * 11, 60, z1 + 1, cx + s * 16, 60, z1 + 1, ironFn, 'iron');
        g.box(cx + s * 13, 58, z0 - 1, cx + s * 14, 62, z0 - 1, ironFn, 'iron');
        g.box(cx + s * 11, 60, z0 - 1, cx + s * 16, 60, z0 - 1, ironFn, 'iron');
      }
    }
  }

  // Rear exterior stone chimney flue rising cleanly against -Z shaft (z=26..33, y=0..108)
  for (let y = 0; y <= 108; y += 1) {
    const chW = y < 48 ? 6 : 5;
    const chZ0 = y < 48 ? 22 : 25;
    const chZ1 = y < 48 ? 31 : 33;
    const isCollar = y === 50 || y === 74 || y === 96 || y === 106;
    g.box(cx - chW, y, chZ0, cx + chW, y, chZ1, isCollar ? ironFn : basaltXY, isCollar ? 'iron' : 'stone');
    if (y === 108) {
      g.box(cx - 4, y, chZ0 + 1, cx + 4, y + 1, chZ1 - 1, basaltXY, 'stone');
      g.box(cx - 2, y + 2, chZ0 + 2, cx + 2, y + 3, chZ1 - 2, ironFn, 'forged_metal');
    }
  }

  // Recessed front arched iron-studded oak gate (+Z face, z = 82..86)
  g.clearBox(cx - 8, 2, 81, cx + 8, 26, 89);
  for (let y = 2; y <= 26; y += 1) {
    const archHalf = y > 18 ? Math.round(Math.sqrt(Math.max(0, 64 - (y - 18) * (y - 18)))) : 8;
    for (let x = cx - archHalf; x <= cx + archHalf; x += 1) {
      const isStrap = y === 8 || y === 16 || y === 21;
      g.set(x, y, 81, isStrap ? ironFn(x, y, 81) : timberXY(x, y, 81), isStrap ? 'iron' : 'timber');
    }
    // Arch voussoirs protruding around gate opening
    if (y <= 18) {
      g.box(cx - 10, y, 83, cx - 9, y, 87, basaltXY, 'stone');
      g.box(cx + 9, y, 83, cx + 10, y, 87, basaltXY, 'stone');
    }
  }
  for (let a = 0; a <= 16; a += 1) {
    const ang = (a / 16) * Math.PI;
    const vx = Math.round(cx + Math.cos(ang) * 9.5);
    const vy = Math.round(18 + Math.sin(ang) * 9.5);
    g.box(vx - 1, vy - 1, 83, vx + 1, vy + 1, 87, (a & 1) === 0 ? graniteXY : basaltXY, 'stone');
  }
  // Timber entrance porch rain-hood braced to gate wall
  g.box(cx - 12, 29, 84, cx + 12, 31, 91, timberXY, 'timber');
  g.box(cx - 12, 32, 84, cx + 12, 33, 88, slateXZ, 'tile');
  drawLine6(g, cx - 10, 22, 84, cx - 10, 29, 89, timberXY, 'timber', 0.8);
  drawLine6(g, cx + 10, 22, 84, cx + 10, 29, 89, timberXY, 'timber', 0.8);
  // Warm flanking gate lantern sconces
  for (const s of [-1, 1]) {
    const lx = cx + s * 13;
    drawLine6(g, lx, 18, 84, lx, 18, 87, ironFn, 'iron', 0);
    drawLine6(g, lx, 18, 87, lx, 14, 87, ironFn, 'iron', 0);
    g.box(lx - 1, 13, 86, lx + 1, 13, 88, ironFn, 'iron');
    g.box(lx - 1, 14, 86, lx + 1, 16, 88, watchGlow, 'emissive_rune');
    g.box(lx - 1, 17, 86, lx + 1, 17, 88, ironFn, 'iron');
  }

  // Deep arrow-slit windows with hinged shutters on front, left, and right mid-shaft!
  drawArrowSlitWindow(g, cx, 60, cz + 24, 'z', 1, basaltXY, timberXY, ironFn, watchGlow);
  drawArrowSlitWindow(g, cx - 26, 60, cz, 'x', -1, basaltXY, timberZY, ironFn, watchGlow);
  drawArrowSlitWindow(g, cx + 26, 60, cz, 'x', 1, basaltXY, timberZY, ironFn, watchGlow);

  // ---------------------------------------------------------------------------
  // 3. Overhanging Timber-and-Iron Machicolation Gallery (y = 74..92)
  // ---------------------------------------------------------------------------
  const galX0 = cx - 32; // 65 vox wide
  const galX1 = cx + 32;
  const galZ0 = cz - 30; // 61 vox deep
  const galZ1 = cz + 30;

  // Heavy stepped oak knee-braces / corbels supporting all 4 overhanging sides!
  for (let x = cx - 26; x <= cx + 26; x += 8) {
    drawLine6(g, x, 67, cz + 23, x, 75, galZ1, timberXY, 'timber', 1.1);
    drawLine6(g, x, 67, cz - 23, x, 75, galZ0, timberXY, 'timber', 1.1);
  }
  for (let z = cz - 22; z <= cz + 22; z += 8) {
    drawLine6(g, cx - 25, 67, z, galX0, 75, z, timberZY, 'timber', 1.1);
    drawLine6(g, cx + 25, 67, z, galX1, 75, z, timberZY, 'timber', 1.1);
  }
  // Machicolation gallery floor beam collar & timber hoarding walls
  g.box(galX0, 75, galZ0, galX1, 77, galZ1, timberXY, 'timber');
  for (let y = 78; y <= 91; y += 1) {
    const isIronBand = y === 78 || y === 84 || y === 91;
    for (let z = galZ0; z <= galZ1; z += 1) {
      for (let x = galX0; x <= galX1; x += 1) {
        const dxE = Math.min(x - galX0, galX1 - x);
        const dzE = Math.min(z - galZ0, galZ1 - z);
        if (dxE > 2 && dzE > 2) continue;
        const axis = dzE <= dxE ? 'xy' : 'zy';
        const isCorner = dxE <= 2 && dzE <= 2;
        if (isIronBand || isCorner) {
          g.set(x, y, z, ironFn(x, y, z), 'iron');
        } else {
          g.set(x, y, z, axis === 'xy' ? timberXY(x, y, z) : timberZY(x, y, z), 'timber');
        }
      }
    }
  }
  // Brass Ironthorn shield studs spaced along gallery belt + hooded watch slits
  for (let x = cx - 20; x <= cx + 20; x += 10) {
    g.box(x - 1, 83, galZ1 + 1, x + 1, 86, galZ1 + 1, brassFn, 'brass');
    g.box(x - 1, 83, galZ0 - 1, x + 1, 86, galZ0 - 1, brassFn, 'brass');
    if (Math.abs(x - cx) === 10) {
      for (const dirZ of [1, -1]) {
        const zf = dirZ > 0 ? galZ1 : galZ0;
        g.clearBox(x - 2, 81, zf - dirZ * 3, x + 2, 88, zf + dirZ);
        g.box(x - 2, 80, zf - dirZ * 3, x + 2, 81, zf, timberXY, 'timber');
        g.box(x - 2, 82, zf - dirZ * 2, x + 2, 88, zf - dirZ * 2, watchGlow, 'emissive_rune');
        g.box(x, 82, zf, x, 88, zf, ironFn, 'iron');
      }
    }
  }
  for (const sz of [cz - 12, cz + 12]) {
    for (const dirX of [-1, 1]) {
      const xf = dirX > 0 ? galX1 : galX0;
      g.clearBox(xf - dirX * 3, 81, sz - 2, xf + dirX, 88, sz + 2);
      g.box(xf - dirX * 3, 80, sz - 2, xf, 81, sz + 2, timberZY, 'timber');
      g.box(xf - dirX * 2, 82, sz - 2, xf - dirX * 2, 88, sz + 2, watchGlow, 'emissive_rune');
      g.box(xf, 82, sz, xf, 88, sz, ironFn, 'iron');
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Steep Dark-Slate Hipped Roof (y=91..123) + Snow Drift + Lightning Spike
  // ---------------------------------------------------------------------------
  const roofX0 = galX0 - 4;
  const roofX1 = galX1 + 4;
  const roofZ0 = galZ0 - 4;
  const roofZ1 = galZ1 + 4;
  const roofBaseY = 91;
  const roofRise = 31;

  for (let z = roofZ0; z <= roofZ1; z += 1) {
    for (let x = roofX0; x <= roofX1; x += 1) {
      const u = Math.abs(x - cx) / (roofX1 - cx);
      const v = Math.abs(z - cz) / (roofZ1 - cz);
      const t = Math.max(u, v);
      // Slight concave alpine bell kick near the eaves!
      const h = roofBaseY + Math.round(roofRise * Math.pow(1 - t, 1.12));
      const low = Math.max(roofBaseY, h - 3);
      for (let y = low; y <= h; y += 1) {
        const isTop = y === h;
        const onRidge = Math.abs(u - v) < 0.055;
        // Organic coherent wind-swept alpine snowdrifts (never random confetti!)
        const drift = Math.sin(x * 0.13 + z * 0.09) + Math.cos(z * 0.15 - x * 0.11);
        const leeBias = z < cz ? 0.35 : -0.15;
        const eaveBand = t > 0.72 && t < 0.94 && drift > 0.35;
        const isSnow = isTop && !onRidge && (eaveBand || (drift + leeBias > 1.05 && y > 96));
        if (onRidge && isTop) {
          g.set(x, y, z, ironFn(x, y, z), 'forged_metal');
        } else if (isSnow) {
          g.set(x, y, z, snowFn(x, y, z), 'snow');
        } else {
          g.set(x, y, z, Math.floor(y / 3) & 1 ? slateXZ(x, y, z) : slateXY(x, y, z), 'tile');
        }
      }
      // Solid timber soffit closure under overhanging eaves
      if (t >= 0.84 && t <= 0.96 && ((x - cx) % 6 === 0 || (z - cz) % 6 === 0)) {
        g.box(x, roofBaseY - 1, z, x, roofBaseY + 1, z, timberXY, 'timber');
      }
    }
  }
  // Small front gabled watch dormer jutting through the steep slate slope
  for (let y = 96; y <= 109; y += 1) {
    const hw = Math.max(0, Math.round(7 - Math.max(0, y - 102) * 1.1));
    g.box(cx - hw, y, cz + 14, cx + hw, y, cz + 25, timberXY, 'timber');
    if (y >= 102) {
      g.box(cx - hw - 1, y + 1, cz + 13, cx + hw + 1, y + 1, cz + 26, slateXZ, 'tile');
      if (y % 2 === 0 && hw <= 4) g.box(cx - hw - 1, y + 2, cz + 15, cx + hw + 1, y + 2, cz + 25, snowFn, 'snow');
    }
  }
  g.clearBox(cx - 2, 98, cz + 22, cx + 2, 102, cz + 26);
  g.box(cx - 2, 97, cz + 21, cx + 2, 98, cz + 25, timberXY, 'timber');
  g.box(cx - 2, 99, cz + 22, cx + 2, 102, cz + 22, watchGlow, 'emissive_rune');
  g.box(cx, 99, cz + 24, cx, 102, cz + 24, ironFn, 'iron');

  // Iron crown ridge collar + forged-iron lightning spike finial (y=121..140 => 141 vox = 8.8125m!)
  g.box(cx - 5, 121, cz - 5, cx + 5, 123, cz + 5, ironFn, 'forged_metal');
  g.box(cx - 3, 124, cz - 3, cx + 3, 126, cz + 3, ironFn, 'forged_metal');
  drawLine6(g, cx, 122, cz, cx, 140, cz, steelFn, 'forged_metal', 0);
  // Brass compass sphere & wrought-iron lightning barb tines (6-connected!)
  g.ellipsoid(cx, 129, cz, 2.0, 2.0, 2.0, brassFn, 'brass');
  drawLine6(g, cx - 4, 134, cz, cx + 4, 134, cz, steelFn, 'forged_metal', 0);
  drawLine6(g, cx, 134, cz - 4, cx, 134, cz + 4, steelFn, 'forged_metal', 0);
  g.set(cx - 4, 135, cz, steelFn(cx - 4, 135, cz), 'forged_metal');
  g.set(cx + 4, 135, cz, steelFn(cx + 4, 135, cz), 'forged_metal');
  g.set(cx, 135, cz - 4, steelFn(cx, 135, cz - 4), 'forged_metal');
  g.set(cx, 135, cz + 4, steelFn(cx, 135, cz + 4), 'forged_metal');

  // Subtle side gabled watch-dormer on +X slope for balanced silhouette
  for (let y = 96; y <= 107; y += 1) {
    const hw = Math.max(0, Math.round(6 - Math.max(0, y - 101) * 1.1));
    g.box(cx + 15, y, cz - hw, cx + 26, y, cz + hw, timberZY, 'timber');
    if (y >= 101) {
      g.box(cx + 14, y + 1, cz - hw - 1, cx + 27, y + 1, cz + hw + 1, slateXZ, 'tile');
    }
  }
  g.clearBox(cx + 23, 98, cz - 2, cx + 27, 101, cz + 2);
  g.box(cx + 22, 97, cz - 2, cx + 26, 98, cz + 2, timberZY, 'timber');
  g.box(cx + 23, 99, cz - 2, cx + 23, 101, cz + 2, watchGlow, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 5. Bold Crimson-Iron Banner Pole (front-right bastion corner socket!)
  // ---------------------------------------------------------------------------
  const poleX = cx + 31;
  const poleZ = cz + 32;
  // Grounded stone & iron base socket collar rising solidly off the machicolation corner
  g.box(poleX - 2, 74, poleZ - 4, poleX + 2, 92, poleZ, ironFn, 'iron');
  drawLine6(g, poleX, 90, poleZ, poleX, 118, poleZ, ironFn, 'forged_metal', 0.65);
  g.ellipsoid(poleX, 119, poleZ, 1.5, 1.5, 1.5, brassFn, 'brass');
  drawLine6(g, poleX, 119, poleZ, poleX, 123, poleZ, steelFn, 'forged_metal', 0);

  // Horizontal iron banner crossbar bolted to pole + fluttering crimson swallow-tail pennant!
  const barY = 114;
  drawLine6(g, poleX, barY, poleZ, poleX + 16, barY, poleZ, ironFn, 'iron', 0.45);
  g.set(poleX + 17, barY, poleZ, brassFn(poleX + 17, barY, poleZ), 'brass');
  // 3 brass halyard rings welding cloth top edge straight onto crossbar
  for (const rx of [poleX + 2, poleX + 8, poleX + 14]) {
    g.set(rx, barY - 1, poleZ, brassFn(rx, barY - 1, poleZ), 'brass');
  }
  let prevWave = 0;
  const bannerLen = 28;
  for (let dy = 1; dy <= bannerLen; dy += 1) {
    const t = dy / bannerLen;
    const y = barY - dy;
    const rawWave = dy <= 2 ? 0 : Math.round(Math.sin(t * Math.PI * 1.9) * 1.2);
    const wave = prevWave + Math.max(-1, Math.min(1, rawWave - prevWave));
    for (let u = 1; u <= 15; u += 1) {
      const nu = Math.abs((u - 8) / 7);
      // Swallow-tail notch at lower tip
      if (t > 0.72 && nu < (t - 0.68) * 2.1 && t > 0.76 + nu * 0.25) continue;
      const isBorder = u === 1 || u === 15 || dy === 1;
      // Stylized golden-brass diamond with dark iron-thorn cross inside!
      const dxE = Math.abs(u - 8);
      const dyE = Math.abs((t - 0.42) * 18);
      const isDiamond = t > 0.22 && t < 0.62 && (dxE + dyE <= 4.3);
      const isThorn = isDiamond && (dxE <= 0.6 || (dyE <= 0.7 && dxE <= 2.4));
      const col = isThorn
        ? ironFn(poleX + u, y, poleZ + wave)
        : isDiamond
          ? brassFn(poleX + u, y, poleZ + wave)
          : isBorder
            ? shadeColorHex(brassFn(poleX + u, y, poleZ + wave), 0.92)
            : crimsonCloth(poleX + u, y, poleZ + wave);
      const mat = isThorn ? 'forged_metal' : isDiamond || isBorder ? 'brass' : 'fabric';
      const zLo = Math.min(prevWave, wave);
      const zHi = Math.max(prevWave, wave);
      for (let sw = zLo; sw <= zHi; sw += 1) {
        g.set(poleX + u, y, poleZ + sw, col, mat);
        // Subtle 2-vox thickness so banner reads cleanly from all 4 directions
        g.set(poleX + u, y, poleZ + sw + 1, col, mat);
      }
    }
    prevWave = wave;
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  if (handle.object3D) {
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '铁棘边境戍楼',
  nameEn: 'Ironthorn Border Watchkeep',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default entry;
