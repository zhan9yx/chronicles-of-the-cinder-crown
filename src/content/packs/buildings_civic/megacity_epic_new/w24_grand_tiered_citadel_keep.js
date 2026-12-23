/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_grand_tiered_citadel_keep.js
 * Wave-25D MegaFacadeCraftV2 Rebuild: mc_grand_tiered_citadel_keep
 *
 * Unified asymmetric imperial citadel keep combining OPT6_BASALT_FORTRESS_CITADEL
 * lower fortifications with OPT4_CLASSICAL_COLONNADE_COFFERED upper sovereign hall:
 * single grand fortified gatehouse with stepped approach ramp and raised iron portcullis,
 * battered basalt outer curtain with 4 asymmetric cylindrical corner turrets, corbeled
 * machicolations, deep recessed lancet arches and stepped buttresses on ALL 4 sides,
 * warm dressed limestone upper colonnaded loggia tier with hipped slate roof, soaring
 * asymmetric bell/watch tower with bartizan spirelets, and crimson heraldic banners.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_grand_tiered_citadel_keep';
export const entryId = id;
export const category = 'buildings_civic';
export const name = 'Grand Tiered Citadel Keep';

const VS = 0.0625;
const DIM_X = 204;
const DIM_Y = 236;
const DIM_Z = 204;

const MATERIAL_KEYS = Object.freeze([
  'basalt',
  'stone',
  'ashlar',
  'slate',
  'iron',
  'brass',
  'timber',
  'cloth',
  'glass',
  'emissive_rune',
]);

// Palette: integer hex only
const C_BASALT = 0x4b4e55;
const C_BASALT_MID = 0x62666e;
const C_BASALT_DARK = 0x33363c;
const C_LIME = 0xd9ceb8;
const C_LIME_LIGHT = 0xeae0cc;
const C_LIME_WARM = 0xc2b294;
const C_SLATE = 0x3f4b5a;
const C_SLATE_DARK = 0x2d3642;
const C_SLATE_LIGHT = 0x586678;
const C_IRON = 0x32363c;
const C_BRASS = 0xc49a42;
const C_BRASS_BRIGHT = 0xe0b960;
const C_WOOD = 0x523622;
const C_CLOTH = 0x9c282e;
const C_GLASS_WARM = 0xd9a84a;
const C_EMISSIVE = 0xffb24c;

// Orthogonal painters (ZERO u = x+z diagonal/barcode stripes)
// Sized for crisp architectural coursing while keeping AO-greedy LOD0 in 110k-320k verts
const pBasaltXY = paint('ashlar', C_BASALT, { plane: 'xy', courseH: 14, blockW: 24, variance: 0.035, mortar: false });
const pBasaltZY = paint('ashlar', C_BASALT, { plane: 'zy', courseH: 14, blockD: 24, variance: 0.035, mortar: false });
const pBasaltXZ = paint('ashlar', C_BASALT_MID, { plane: 'xz', blockW: 20, blockD: 20, variance: 0.035, mortar: false });
const pBasaltTrimXY = paint('ashlar', C_BASALT_MID, { plane: 'xy', courseH: 10, blockW: 20, variance: 0.025, mortar: false });
const pBasaltTrimZY = paint('ashlar', C_BASALT_MID, { plane: 'zy', courseH: 10, blockD: 20, variance: 0.025, mortar: false });
const pLimeXY = paint('ashlar', C_LIME, { plane: 'xy', courseH: 12, blockW: 22, variance: 0.03, mortar: false });
const pLimeZY = paint('ashlar', C_LIME, { plane: 'zy', courseH: 12, blockD: 22, variance: 0.03, mortar: false });
const pLimeXZ = paint('ashlar', C_LIME, { plane: 'xz', blockW: 20, blockD: 20, variance: 0.03, mortar: false });
const pTrimXY = paint('ashlar', C_LIME_LIGHT, { plane: 'xy', courseH: 10, blockW: 20, variance: 0.02, mortar: false });
const pTrimZY = paint('ashlar', C_LIME_LIGHT, { plane: 'zy', courseH: 10, blockD: 20, variance: 0.02, mortar: false });
const pTrimXZ = paint('ashlar', C_LIME_LIGHT, { plane: 'xz', blockW: 20, blockD: 20, variance: 0.02, mortar: false });
const pSlateXZ = paint('tile', C_SLATE, { plane: 'xz', courseH: 10, blockW: 16, variance: 0.035, mortar: false });
const pSlateXY = paint('tile', C_SLATE, { plane: 'xy', courseH: 10, blockW: 16, variance: 0.035, mortar: false });
const pSlateZY = paint('tile', C_SLATE, { plane: 'zy', courseH: 10, blockD: 16, variance: 0.035, mortar: false });
const pWoodXY = paint('timber', C_WOOD, { plane: 'xy', plankW: 5, plankLen: 24, variance: 0.035, mortar: false });

function pickOrthoWall(dx, dz, painterXY, painterZY) {
  return Math.abs(dx) >= Math.abs(dz) ? painterZY : painterXY;
}

function setV(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  const c = typeof color === 'function' ? color(ix, iy, iz) : color;
  g.set(ix, iy, iz, c, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) g.clear(ix, iy, iz);
}

function fillBoxPainted(g, x0, y0, z0, x1, y1, z1, fnXY, fnZY, fnXZ, mat) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    const isTopBot = y === ay || y === by;
    for (let z = az; z <= bz; z += 1) {
      const isZFace = z === az || z === bz;
      for (let x = ax; x <= bx; x += 1) {
        const isXFace = x === ax || x === bx;
        let c;
        if (isTopBot && !isXFace && !isZFace) c = fnXZ(x, y, z);
        else if (isZFace && !isXFace) c = fnXY(x, y, z);
        else if (isXFace) c = fnZY(x, y, z);
        else c = fnXZ(x, y, z);
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function fillCylinderRing(g, cx, cz, y0, y1, rOuter, rInner, painterXY, painterZY, mat) {
  const ay = Math.max(0, Math.round(y0));
  const by = Math.min(g.dimY - 1, Math.round(y1));
  const rOutSq = rOuter * rOuter;
  const rInSq = rInner > 0 ? rInner * rInner : -1;
  const rx = Math.ceil(rOuter);
  for (let y = ay; y <= by; y += 1) {
    for (let dz = -rx; dz <= rx; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= rOutSq && d2 >= rInSq) {
          const fn = pickOrthoWall(dx, dz, painterXY, painterZY);
          setV(g, cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), mat);
        }
      }
    }
  }
}

function fillDisk(g, cx, cz, y, rOuter, rInner, painterXZ, mat) {
  const rOutSq = rOuter * rOuter;
  const rInSq = rInner > 0 ? rInner * rInner : -1;
  const rx = Math.ceil(rOuter);
  for (let dz = -rx; dz <= rx; dz += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      const d2 = dx * dx + dz * dz;
      if (d2 <= rOutSq && d2 >= rInSq) {
        setV(g, cx + dx, y, cz + dz, painterXZ(cx + dx, y, cz + dz), mat);
      }
    }
  }
}

function buildCornerTurret(g, cx, cz, rBase, yTop, roofH) {
  // Battered cylindrical basalt shaft (solid core eliminates hidden internal cylinder faces)
  for (let y = 0; y <= yTop; y += 1) {
    const t = Math.min(1, y / 44);
    const rOuter = rBase + (1 - t) * 2.5;
    fillCylinderRing(g, cx, cz, y, y, rOuter, 0, pBasaltXY, pBasaltZY, 'basalt');
  }
  // Arrow-slit embrasures around turret
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI * 2) / 6;
    for (const sy of [36, 62, 82]) {
      if (sy > yTop - 10) continue;
      for (let dy = 0; dy < 9; dy += 1) {
        for (let r = rBase - 3; r <= rBase + 3; r += 0.8) {
          clearV(g, cx + Math.cos(a) * r, sy + dy, cz + Math.sin(a) * r);
        }
      }
    }
  }
  // Corbeled machicolation crown
  fillCylinderRing(g, cx, cz, yTop - 3, yTop - 2, rBase + 1.2, rBase - 4, pBasaltTrimXY, pBasaltTrimZY, 'basalt');
  fillCylinderRing(g, cx, cz, yTop - 1, yTop + 3, rBase + 2.8, rBase - 3.5, pBasaltTrimXY, pBasaltTrimZY, 'basalt');
  // Crenellations / merlons around turret parapet
  for (let k = 0; k < 12; k += 1) {
    const a = (k * Math.PI * 2) / 12;
    for (let s = -1; s <= 1; s += 1) {
      const aa = a + s * 0.08;
      const mx = cx + Math.cos(aa) * (rBase + 2.2);
      const mz = cz + Math.sin(aa) * (rBase + 2.2);
      for (let y = yTop + 4; y <= yTop + 7; y += 1) setV(g, mx, y, mz, C_BASALT_MID, 'basalt');
    }
  }
  // Conical slate roof
  for (let ry = 0; ry <= roofH; ry += 1) {
    const r = Math.max(0, (rBase + 1.6) * (1 - ry / roofH));
    fillDisk(g, cx, cz, yTop + 4 + ry, r, Math.max(0, r - 2.4), pSlateXZ, 'slate');
  }
  // Brass finial spire
  for (let y = 0; y < 8; y += 1) {
    setV(g, cx, yTop + 4 + roofH + y, cz, C_BRASS_BRIGHT, 'brass');
  }
}

function buildSteppedButtressZ(g, xCenter, zWall, zDir, yBase, yTop) {
  for (let tier = 0; tier < 3; tier += 1) {
    const y0 = yBase + tier * Math.floor((yTop - yBase) / 3);
    const y1 = tier === 2 ? yTop : yBase + (tier + 1) * Math.floor((yTop - yBase) / 3);
    const depth = 7 - tier * 2;
    const z0 = zDir > 0 ? zWall : zWall - depth;
    const z1 = zDir > 0 ? zWall + depth : zWall;
    fillBoxPainted(g, xCenter - 3, y0, z0, xCenter + 3, y1, z1, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
    // Sloped limestone drip cap on each step
    fillBoxPainted(g, xCenter - 3, y1 + 1, z0, xCenter + 3, y1 + 1, z1, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  }
}

function buildSteppedButtressX(g, xWall, zCenter, xDir, yBase, yTop) {
  for (let tier = 0; tier < 3; tier += 1) {
    const y0 = yBase + tier * Math.floor((yTop - yBase) / 3);
    const y1 = tier === 2 ? yTop : yBase + (tier + 1) * Math.floor((yTop - yBase) / 3);
    const depth = 7 - tier * 2;
    const x0 = xDir > 0 ? xWall : xWall - depth;
    const x1 = xDir > 0 ? xWall + depth : xWall;
    fillBoxPainted(g, x0, y0, zCenter - 3, x1, y1, zCenter + 3, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
    fillBoxPainted(g, x0, y1 + 1, zCenter - 3, x1, y1 + 1, zCenter + 3, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  }
}

function buildLancetNicheZ(g, cx, y0, y1, zWall, zDir, halfW, withLight) {
  const archBaseY = y1 - halfW - 3;
  const depth = 5;
  for (let y = y0; y <= y1; y += 1) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      let inside = true;
      if (y > archBaseY) {
        const ny = (y - archBaseY) / (y1 - archBaseY);
        const nx = Math.abs(dx) / Math.max(1, halfW);
        if (nx * nx + ny * ny > 1.0) inside = false;
      }
      if (!inside) continue;
      for (let d = 0; d < depth; d += 1) {
        clearV(g, cx + dx, y, zWall - zDir * d);
      }
      const zBack = zWall - zDir * (depth - 1);
      if (withLight) {
        const isMullion = dx === 0 || (y - y0) % 7 === 0;
        if (isMullion) setV(g, cx + dx, y, zBack, C_IRON, 'iron');
        else setV(g, cx + dx, y, zBack, (y - y0 > 8 && y - y0 < 18) ? C_EMISSIVE : C_GLASS_WARM, (y - y0 > 8 && y - y0 < 18) ? 'emissive_rune' : 'glass');
      } else {
        setV(g, cx + dx, y, zBack, C_BASALT_DARK, 'basalt');
      }
    }
  }
  // Carved sill & surround
  fillBoxPainted(g, cx - halfW - 1, y0 - 1, zWall, cx + halfW + 1, y0, zWall + zDir, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
}

function buildLancetNicheX(g, xWall, y0, y1, cz, xDir, halfW, withLight) {
  const archBaseY = y1 - halfW - 3;
  const depth = 5;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      let inside = true;
      if (y > archBaseY) {
        const ny = (y - archBaseY) / (y1 - archBaseY);
        const nz = Math.abs(dz) / Math.max(1, halfW);
        if (nz * nz + ny * ny > 1.0) inside = false;
      }
      if (!inside) continue;
      for (let d = 0; d < depth; d += 1) {
        clearV(g, xWall - xDir * d, y, cz + dz);
      }
      const xBack = xWall - xDir * (depth - 1);
      if (withLight) {
        const isMullion = dz === 0 || (y - y0) % 7 === 0;
        if (isMullion) setV(g, xBack, y, cz + dz, C_IRON, 'iron');
        else setV(g, xBack, y, cz + dz, (y - y0 > 8 && y - y0 < 18) ? C_EMISSIVE : C_GLASS_WARM, (y - y0 > 8 && y - y0 < 18) ? 'emissive_rune' : 'glass');
      } else {
        setV(g, xBack, y, cz + dz, C_BASALT_DARK, 'basalt');
      }
    }
  }
  fillBoxPainted(g, xWall, y0 - 1, cz - halfW - 1, xWall + xDir, y0, cz + halfW + 1, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
}

function buildMachicolationsZ(g, x0, x1, zWall, zDir, yBase) {
  // Projecting parapet overhang
  fillBoxPainted(g, x0, yBase + 3, zWall, x1, yBase + 8, zWall + zDir * 3, pBasaltTrimXY, pBasaltTrimZY, pBasaltXZ, 'basalt');
  // Corbel brackets every 5 voxels
  for (let x = x0 + 2; x <= x1 - 2; x += 5) {
    fillBoxPainted(g, x - 1, yBase, zWall, x + 1, yBase + 2, zWall + zDir * 2, pBasaltTrimXY, pBasaltTrimZY, pBasaltXZ, 'basalt');
    fillBoxPainted(g, x - 1, yBase + 9, zWall + zDir * 2, x + 1, yBase + 13, zWall + zDir * 3, pBasaltTrimXY, pBasaltTrimZY, pBasaltXZ, 'basalt');
  }
}

function buildMachicolationsX(g, xWall, xDir, z0, z1, yBase) {
  fillBoxPainted(g, xWall, yBase + 3, z0, xWall + xDir * 3, yBase + 8, z1, pBasaltTrimXY, pBasaltTrimZY, pBasaltXZ, 'basalt');
  for (let z = z0 + 2; z <= z1 - 2; z += 5) {
    fillBoxPainted(g, xWall, yBase, z - 1, xWall + xDir * 2, yBase + 2, z + 1, pBasaltTrimXY, pBasaltTrimZY, pBasaltXZ, 'basalt');
    fillBoxPainted(g, xWall + xDir * 2, yBase + 9, z - 1, xWall + xDir * 3, yBase + 13, z + 1, pBasaltTrimXY, pBasaltTrimZY, pBasaltXZ, 'basalt');
  }
}

function buildBannerZ(g, cx, zOut, yTop, height) {
  // Iron crossbar arm
  fillBoxPainted(g, cx - 4, yTop, zOut - 2, cx + 4, yTop, zOut, () => C_IRON, () => C_IRON, () => C_IRON, 'iron');
  setV(g, cx - 5, yTop, zOut, C_BRASS_BRIGHT, 'brass');
  setV(g, cx + 5, yTop, zOut, C_BRASS_BRIGHT, 'brass');
  // Draped cloth banner with gold trim & swallowtail notch
  for (let dy = 0; dy < height; dy += 1) {
    const y = yTop - 1 - dy;
    const zWave = zOut + Math.round(Math.sin(dy * 0.28) * 0.7);
    for (let dx = -3; dx <= 3; dx += 1) {
      if (dy > height - 5 && Math.abs(dx) < dy - (height - 5)) continue;
      const isTrim = Math.abs(dx) === 3 || dy === 0 || (dy === Math.floor(height * 0.45) && Math.abs(dx) <= 1);
      setV(g, cx + dx, y, zWave, isTrim ? C_BRASS_BRIGHT : C_CLOTH, isTrim ? 'brass' : 'cloth');
    }
  }
}

function buildCitadelGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // 1. Grounded Rocky/Basalt Foundation Plinth (y = 0..13)
  fillBoxPainted(g, 18, 0, 18, 186, 6, 168, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  fillBoxPainted(g, 24, 7, 24, 180, 13, 162, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');

  // 2. Battered Basalt Outer Curtain Fortress (y = 12..82, x = 30..174, z = 28..154)
  for (let y = 12; y <= 82; y += 1) {
    const t = Math.min(1, (y - 12) / 36);
    const flare = Math.round((1 - t) * 5);
    const x0 = 30 - flare;
    const x1 = 174 + flare;
    const z0 = 28 - flare;
    const z1 = 154 + flare;
    fillBoxPainted(g, x0, y, z0, x1, y, z1, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  }
  // Upper battlement deck surface (y = 83..85)
  fillBoxPainted(g, 28, 83, 26, 176, 85, 156, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');

  // Corbeled Machicolations & Battlements on ALL 4 curtain sides
  buildMachicolationsZ(g, 46, 158, 154, 1, 76);
  buildMachicolationsZ(g, 46, 158, 28, -1, 76);
  buildMachicolationsX(g, 30, -1, 46, 136, 76);
  buildMachicolationsX(g, 174, 1, 46, 136, 76);

  // 3. Single Grand Fortified Gatehouse & Stepped Approach Ramp (+Z centered at x=102)
  // Wide stepped approach ramp (z = 166..196, rising y = 0..14)
  for (let s = 0; s < 14; s += 1) {
    const sz = 196 - s * 2;
    fillBoxPainted(g, 82, 0, sz - 1, 122, s + 1, sz, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  }
  // Flanking ramp cheek walls & glowing fire braziers
  for (const wx of [79, 125]) {
    fillBoxPainted(g, wx - 2, 0, 156, wx + 2, 18, 196, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
    fillBoxPainted(g, wx - 3, 19, 190, wx + 3, 20, 196, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
    fillBoxPainted(g, wx - 1, 21, 192, wx + 1, 24, 194, () => C_IRON, () => C_IRON, () => C_IRON, 'iron');
    fillBoxPainted(g, wx - 1, 22, 192, wx + 1, 23, 194, () => C_EMISSIVE, () => C_EMISSIVE, () => C_EMISSIVE, 'emissive_rune');
  }
  // Projecting gatehouse barbican frame (SINGLE central gate!)
  fillBoxPainted(g, 76, 12, 150, 128, 78, 166, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  buildMachicolationsZ(g, 75, 129, 166, 1, 72);
  // Deeply recessed 16-voxel central gatehouse arch (x = 86..118, y = 14..52)
  const gx = 102;
  const gHalfW = 15;
  const gArchBase = 36;
  const gArchTop = 52;
  for (let y = 14; y <= gArchTop; y += 1) {
    for (let dx = -gHalfW; dx <= gHalfW; dx += 1) {
      let inArch = true;
      if (y > gArchBase) {
        const ny = (y - gArchBase) / (gArchTop - gArchBase);
        const nx = Math.abs(dx) / gHalfW;
        if (nx * nx + ny * ny > 1.0) inArch = false;
      }
      if (!inArch) continue;
      for (let z = 148; z <= 167; z += 1) clearV(g, gx + dx, y, z);
    }
  }
  // Carved limestone voussoir arch ring around single gate
  for (let ang = 0; ang <= 180; ang += 2) {
    const r = (ang * Math.PI) / 180;
    const ax = Math.round(gx + Math.cos(r) * (gHalfW + 1));
    const ay = Math.round(gArchBase + Math.sin(r) * (gArchTop - gArchBase + 1));
    setV(g, ax, ay, 166, C_LIME_LIGHT, 'ashlar');
    setV(g, ax, ay + 1, 167, C_LIME, 'ashlar');
  }
  // Forged Iron Raised Portcullis hanging halfway down gate throat (z = 161)
  for (let dx = -gHalfW + 1; dx <= gHalfW - 1; dx += 1) {
    for (let y = 30; y <= gArchTop - 2; y += 1) {
      if (Math.abs(dx) % 4 === 0 || (y - 30) % 5 === 0) {
        setV(g, gx + dx, y, 161, C_IRON, 'iron');
      }
    }
    if (Math.abs(dx) % 4 === 0) setV(g, gx + dx, 29, 161, C_IRON, 'iron');
  }
  // Recessed heavy oak double doors behind portcullis (z = 150)
  fillBoxPainted(g, gx - 14, 14, 150, gx + 14, 46, 152, pWoodXY, pWoodXY, pWoodXY, 'timber');
  for (const hy of [22, 32, 42]) {
    fillBoxPainted(g, gx - 14, hy, 153, gx + 14, hy, 153, () => C_IRON, () => C_IRON, () => C_IRON, 'iron');
  }
  // Brass heraldic crest medallion above gatehouse
  fillDisk(g, gx, 167, 62, 4.5, 0, () => C_BRASS_BRIGHT, 'brass');
  fillDisk(g, gx, 168, 62, 2.2, 0, () => C_CLOTH, 'cloth');

  // 4. Stepped Buttresses & Deep Recessed Lancet Arches on ALL 4 SIDES
  // FRONT (+Z) flanking the single gatehouse
  buildSteppedButtressZ(g, 58, 154, 1, 12, 74);
  buildSteppedButtressZ(g, 146, 154, 1, 12, 74);
  buildLancetNicheZ(g, 66, 30, 62, 154, 1, 4, true);
  buildLancetNicheZ(g, 138, 30, 62, 154, 1, 4, true);
  // BACK (-Z)
  for (const bx of [58, 86, 118, 146]) buildSteppedButtressZ(g, bx, 28, -1, 12, 74);
  for (const wx of [72, 102, 132]) buildLancetNicheZ(g, wx, 28, 64, 28, -1, 5, true);
  // WEST (-X)
  for (const bz of [56, 91, 126]) buildSteppedButtressX(g, 30, bz, -1, 12, 74);
  for (const wz of [74, 109]) buildLancetNicheX(g, 30, 28, 64, wz, -1, 5, true);
  // EAST (+X)
  for (const bz of [56, 91, 126]) buildSteppedButtressX(g, 174, bz, 1, 12, 74);
  for (const wz of [74, 109]) buildLancetNicheX(g, 174, 28, 64, wz, 1, 5, true);

  // 5. Four Asymmetric Cylindrical Corner Turrets
  buildCornerTurret(g, 32, 152, 16, 108, 28); // SW
  buildCornerTurret(g, 172, 152, 16, 102, 24); // SE
  buildCornerTurret(g, 32, 32, 18, 118, 30);   // NW
  buildCornerTurret(g, 172, 32, 15, 100, 22);  // NE

  // 6. OPT4 Classical Colonnaded Sovereign Hall (warm dressed limestone, y = 84..176)
  // Podium & balustrade offset slightly west for asymmetric imperial composition
  const hx0 = 50;
  const hx1 = 142;
  const hz0 = 52;
  const hz1 = 132;
  fillBoxPainted(g, hx0 - 2, 84, hz0 - 2, hx1 + 2, 92, hz1 + 2, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  // Recessed inner hall core (6 voxels inset behind outer colonnade!)
  fillBoxPainted(g, hx0 + 6, 93, hz0 + 6, hx1 - 6, 138, hz1 - 6, pLimeXY, pLimeZY, pLimeXZ, 'ashlar');
  // Recessed arched sovereign windows inside colonnade on ALL 4 sides
  for (const wx of [66, 86, 106, 126]) {
    buildLancetNicheZ(g, wx, 98, 128, hz1 - 6, 1, 4, true);
    buildLancetNicheZ(g, wx, 98, 128, hz0 + 6, -1, 4, true);
  }
  for (const wz of [68, 92, 116]) {
    buildLancetNicheX(g, hx0 + 6, 98, 128, wz, -1, 4, true);
    buildLancetNicheX(g, hx1 - 6, 98, 128, wz, 1, 4, true);
  }
  // Full 4-sided classical colonnade perimeter
  for (let x = hx0; x <= hx1; x += 11) {
    for (const czCol of [hz0, hz1]) {
      fillCylinderRing(g, x, czCol, 93, 131, 2.2, 0, pTrimXY, pTrimZY, 'ashlar');
      fillBoxPainted(g, x - 3, 132, czCol - 3, x + 3, 134, czCol + 3, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
    }
  }
  for (let z = hz0 + 11; z <= hz1 - 11; z += 11) {
    for (const cxCol of [hx0, hx1]) {
      fillCylinderRing(g, cxCol, z, 93, 131, 2.2, 0, pTrimXY, pTrimZY, 'ashlar');
      fillBoxPainted(g, cxCol - 3, 132, z - 3, cxCol + 3, 134, z + 3, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
    }
  }
  // Entablature & coffered cornice (y = 135..143)
  fillBoxPainted(g, hx0 - 3, 135, hz0 - 3, hx1 + 3, 141, hz1 + 3, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  fillBoxPainted(g, hx0 - 4, 142, hz0 - 4, hx1 + 4, 143, hz1 + 4, () => C_BRASS, () => C_BRASS, () => C_BRASS, 'brass');
  // Steep Hipped Slate Roof over Sovereign Hall (y = 144..176)
  for (let ry = 0; ry <= 32; ry += 1) {
    const insetX = Math.round(ry * 1.15);
    const insetZ = Math.round(ry * 1.25);
    if (hx0 - 2 + insetX > hx1 + 2 - insetX) break;
    if (hz0 - 2 + insetZ > hz1 + 2 - insetZ) break;
    fillBoxPainted(g, hx0 - 2 + insetX, 144 + ry, hz0 - 2 + insetZ, hx1 + 2 - insetX, 144 + ry, hz1 + 2 - insetZ, pSlateXY, pSlateZY, pSlateXZ, 'slate');
  }
  // Brass ridge cresting & finials on sovereign hall roof
  fillBoxPainted(g, 84, 174, 92, 108, 176, 92, () => C_BRASS, () => C_BRASS, () => C_BRASS, 'brass');
  for (const fx of [84, 108]) {
    for (let y = 176; y <= 185; y += 1) setV(g, fx, y, 92, C_BRASS_BRIGHT, 'brass');
  }
  // Classical FRONT (+Z) triangular pediment on sovereign hall
  for (let py = 0; py <= 18; py += 1) {
    const hw = Math.round(28 - py * 1.55);
    if (hw < 0) break;
    fillBoxPainted(g, 96 - hw, 144 + py, hz1 - 2, 96 + hw, 144 + py, hz1 + 3, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  }
  fillDisk(g, 96, hz1 + 4, 150, 3, 0, () => C_BRASS_BRIGHT, 'brass');

  // 7. Soaring Asymmetric Bell / Sovereign Watch Tower (NE shoulder)
  const tx = 146;
  const tz = 68;
  // Grounded basalt lower tower shaft (y = 12..110)
  fillBoxPainted(g, tx - 19, 12, tz - 19, tx + 19, 110, tz + 19, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  // Dressed limestone upper tower shaft (y = 111..164)
  fillBoxPainted(g, tx - 17, 111, tz - 17, tx + 17, 164, tz + 17, pLimeXY, pLimeZY, pLimeXZ, 'ashlar');
  // Strong corner pilasters
  for (const sx of [-18, 18]) {
    for (const sz of [-18, 18]) {
      fillBoxPainted(g, tx + sx - 2, 84, tz + sz - 2, tx + sx + 2, 166, tz + sz + 2, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
    }
  }
  // Twin recessed lancet windows on all 4 sides of tower
  for (const off of [-6, 6]) {
    buildLancetNicheZ(g, tx + off, 122, 152, tz + 17, 1, 3, true);
    buildLancetNicheZ(g, tx + off, 122, 152, tz - 17, -1, 3, true);
    buildLancetNicheX(g, tx + 17, 122, 152, tz + off, 1, 3, true);
    buildLancetNicheX(g, tx - 17, 122, 152, tz + off, -1, 3, true);
  }
  // Cantilevered Corbeled Belfry Crown (y = 165..192)
  fillBoxPainted(g, tx - 20, 165, tz - 20, tx + 20, 170, tz + 20, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  fillBoxPainted(g, tx - 18, 171, tz - 18, tx + 18, 192, tz + 18, pLimeXY, pLimeZY, pLimeXZ, 'ashlar');
  // Open belfry cavity with 3-arch openings on all 4 faces + hanging bronze bell
  for (let y = 172; y <= 187; y += 1) {
    for (let d = -12; d <= 12; d += 1) {
      for (let e = -12; e <= 12; e += 1) clearV(g, tx + d, y, tz + e);
    }
  }
  for (const off of [-8, 0, 8]) {
    for (let y = 173; y <= 186; y += 1) {
      for (let s = -2; s <= 2; s += 1) {
        clearV(g, tx + off + s, y, tz + 18);
        clearV(g, tx + off + s, y, tz + 17);
        clearV(g, tx + off + s, y, tz - 18);
        clearV(g, tx + off + s, y, tz - 17);
        clearV(g, tx + 18, y, tz + off + s);
        clearV(g, tx + 17, y, tz + off + s);
        clearV(g, tx - 18, y, tz + off + s);
        clearV(g, tx - 17, y, tz + off + s);
      }
    }
  }
  // Hanging bronze bell inside belfry
  fillCylinderRing(g, tx, tz, 175, 184, 5, 2, () => C_BRASS, () => C_BRASS, 'brass');
  fillDisk(g, tx, tz, 174, 6, 3, () => C_BRASS_BRIGHT, 'brass');
  // Gilded brass clock/sun medallion facing FRONT (+Z)
  fillDisk(g, tx, tz + 19, 158, 5, 0, () => C_BRASS_BRIGHT, 'brass');
  fillDisk(g, tx, tz + 20, 158, 2.5, 0, () => C_EMISSIVE, 'emissive_rune');
  // Steep Pyramidal Slate Spire (y = 193..224)
  for (let sy = 0; sy <= 31; sy += 1) {
    const hw = Math.round(19 * (1 - sy / 31));
    fillBoxPainted(g, tx - hw, 193 + sy, tz - hw, tx + hw, 193 + sy, tz + hw, pSlateXY, pSlateZY, pSlateXZ, 'slate');
  }
  // 4 miniature corner bartizan spirelets
  for (const sx of [-16, 16]) {
    for (const sz of [-16, 16]) {
      for (let sy = 0; sy <= 14; sy += 1) {
        const r = Math.max(0, 4.5 * (1 - sy / 14));
        fillDisk(g, tx + sx, tz + sz, 193 + sy, r, 0, pSlateXZ, 'slate');
      }
      setV(g, tx + sx, 208, tz + sz, C_BRASS_BRIGHT, 'brass');
    }
  }
  // Tall brass finial & crimson pennant
  for (let y = 224; y <= 233; y += 1) setV(g, tx, y, tz, C_BRASS_BRIGHT, 'brass');
  for (let dx = 1; dx <= 8; dx += 1) {
    const h = Math.max(1, 4 - Math.floor(dx / 3));
    for (let dy = 0; dy < h; dy += 1) setV(g, tx + dx, 232 - dy, tz, C_CLOTH, 'cloth');
  }

  // 8. Slender Octagonal West Stair Turret (breaks -X profile)
  buildCornerTurret(g, 46, 94, 9, 146, 20);

  // 9. Heraldic Crimson & Gold Banners flanking gatehouse & upper hall
  buildBannerZ(g, 80, 169, 66, 26);
  buildBannerZ(g, 124, 169, 66, 26);
  buildBannerZ(g, 64, 134, 126, 22);
  buildBannerZ(g, 128, 134, 126, 22);

  g.pruneFloatingVoxels({ keepLargestOnly: true });

  return g;
}

const FLUID_CONTAINERS = Object.freeze([]);

let _cachedBounds = null;

function computeDefaultBounds() {
  return {
    min: { x: -5.375, y: 0, z: -5.625 },
    max: { x: 5.375, y: 14.625, z: 6.125 },
  };
}

export function build(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const grid = buildCitadelGrid();
  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel,
    aoStrength: 0.94,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  _cachedBounds = handle.bounds;
  handle.fluidContainers = FLUID_CONTAINERS;
  handle.entryId = id;
  handle.category = category;
  return handle;
}

export const buildVisual = build;

export const entry = {
  id,
  entryId,
  name,
  category,
  voxelSizeMeters: VS,
  get bounds() {
    return _cachedBounds || computeDefaultBounds();
  },
  plinth: Object.freeze({
    minY: 0,
    footprintShape: 'battered_citadel_fortress',
    material: 'basalt',
    grounded: true,
  }),
  slopeBearing: Object.freeze({
    maxGradeDeg: 10,
    skirtDepthMeters: 0.625,
  }),
  fluidContainers: FLUID_CONTAINERS,
  atomicSpec: Object.freeze({
    style: 'asymmetric_imperial_citadel_keep',
    lowerProfile: 'OPT6_BASALT_FORTRESS_CITADEL',
    upperProfile: 'OPT4_CLASSICAL_COLONNADE_COFFERED',
    singleCentralGatehouse: true,
    orthogonalMasonry: true,
  }),
  megacitySpec: Object.freeze({
    wave: '25D',
    section: 10,
    tier: 'epic_landmark',
    frontFacing: '+Z',
  }),
  buildVisual,
  build,
};

export const entries = [entry];
export default build;
