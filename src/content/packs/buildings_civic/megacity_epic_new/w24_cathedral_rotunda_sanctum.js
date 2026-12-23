/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_cathedral_rotunda_sanctum.js
 * Wave-25D MegaFacadeCraftV2 Rebuild: mc_cathedral_rotunda_sanctum
 *
 * Monumental cruciform/basilica cathedral centered on a true circular/octagonal
 * domed rotunda drum with ribbed verdigris-copper dome, clerestory arched windows,
 * gilded bronze cupola lantern, grand colonnaded front portico nave with deep
 * 14-voxel entrance arch and stained-glass rose window, asymmetric transept wings
 * with flying buttresses and bell campanile, semicircular apse at BACK (-Z), and
 * an integrated DRY empty circular plaza basin/font in the stepped forecourt.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_cathedral_rotunda_sanctum';
export const entryId = id;
export const category = 'buildings_civic';
export const name = 'Cathedral Rotunda Sanctum';

const VS = 0.0625;
const DIM_X = 200;
const DIM_Y = 232;
const DIM_Z = 224;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'basalt',
  'copper_verdigris',
  'terracotta',
  'brass',
  'iron',
  'timber',
  'glass',
  'emissive_rune',
  'cloth',
]);

// Palette: integer hex only
const C_TRAV = 0xdcd0bc;
const C_TRAV_LIGHT = 0xeae1d0;
const C_TRAV_WARM = 0xc6b090;
const C_BASALT = 0x454442;
const C_BASALT_MID = 0x5c5a57;
const C_BASALT_DARK = 0x333230;
const C_COPPER = 0x4c8a7c;
const C_COPPER_LIGHT = 0x67a797;
const C_COPPER_DARK = 0x326258;
const C_TERRA = 0x9e4234;
const C_TERRA_LIGHT = 0xb55741;
const C_TERRA_DARK = 0x772f25;
const C_BRASS = 0xc99c42;
const C_BRASS_BRIGHT = 0xe2bc62;
const C_IRON = 0x3a3e44;
const C_WOOD = 0x5c3d28;
const C_WOOD_DARK = 0x3e2719;
const C_EMISSIVE = 0xffb852;
const C_CLOTH = 0x8f242b;

// 8 distinct hue buckets for stained glass (avoiding cyan/light-blue static water look)
const STAINED_GLASS = Object.freeze([
  0xc82b3b, // ruby red
  0xe6a127, // amber gold
  0x2fa058, // emerald green
  0x5b3fd6, // violet indigo
  0xc7388c, // magenta rose
  0x8338b8, // amethyst plum
  0xd96828, // warm orange
  0xaab834, // chartreuse gold
]);

// Pre-built orthogonal surface painters (ZERO u = x+z diagonal stripes)
// Sized for crisp architectural coursing while keeping AO-greedy LOD0 in 110k-320k verts
const pTravXY = paint('ashlar', C_TRAV, { plane: 'xy', courseH: 10, blockW: 18, variance: 0.035, mortar: false });
const pTravZY = paint('ashlar', C_TRAV, { plane: 'zy', courseH: 10, blockD: 18, variance: 0.035, mortar: false });
const pTravXZ = paint('ashlar', C_TRAV, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.035, mortar: false });
const pTrimXY = paint('ashlar', C_TRAV_LIGHT, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.025, mortar: false });
const pTrimZY = paint('ashlar', C_TRAV_LIGHT, { plane: 'zy', courseH: 8, blockD: 18, variance: 0.025, mortar: false });
const pTrimXZ = paint('ashlar', C_TRAV_LIGHT, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.025, mortar: false });
const pBasaltXY = paint('ashlar', C_BASALT, { plane: 'xy', courseH: 9, blockW: 18, variance: 0.04, mortar: false });
const pBasaltZY = paint('ashlar', C_BASALT, { plane: 'zy', courseH: 9, blockD: 18, variance: 0.04, mortar: false });
const pBasaltXZ = paint('ashlar', C_BASALT_MID, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.04, mortar: false });
const pTerraXZ = paint('tile', C_TERRA, { plane: 'xz', courseH: 8, blockW: 12, variance: 0.04, mortar: false });
const pTerraXY = paint('tile', C_TERRA, { plane: 'xy', courseH: 8, blockW: 12, variance: 0.04, mortar: false });
const pTerraZY = paint('tile', C_TERRA, { plane: 'zy', courseH: 8, blockD: 12, variance: 0.04, mortar: false });
const pCopperXZ = paint('tile', C_COPPER, { plane: 'xz', courseH: 8, blockW: 14, variance: 0.035, mortar: false });
const pCopperXY = paint('tile', C_COPPER, { plane: 'xy', courseH: 8, blockW: 14, variance: 0.035, mortar: false });
const pCopperZY = paint('tile', C_COPPER, { plane: 'zy', courseH: 8, blockD: 14, variance: 0.035, mortar: false });
const pWoodXY = paint('timber', C_WOOD, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.04, mortar: false });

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

function drawLine3D(g, x0, y0, z0, x1, y1, z1, radius, color, mat) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const z = z0 + (z1 - z0) * t;
    if (radius <= 0.5) {
      setV(g, x, y, z, color, mat);
    } else {
      const r = Math.ceil(radius);
      for (let oy = -r; oy <= r; oy += 1) {
        for (let oz = -r; oz <= r; oz += 1) {
          for (let ox = -r; ox <= r; ox += 1) {
            if (ox * ox + oy * oy + oz * oz <= radius * radius + 0.25) {
              setV(g, x + ox, y + oy, z + oz, color, mat);
            }
          }
        }
      }
    }
  }
}

function buildFlyingButtressX(g, xPier, xWall, zCenter, yBase, yPierTop, yWallHit) {
  // Grounded stone pier (short basalt plinth base + warm travertine ashlar shaft)
  fillBoxPainted(g, xPier - 3, yBase, zCenter - 3, xPier + 3, yBase + 9, zCenter + 3, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  fillBoxPainted(g, xPier - 3, yBase + 10, zCenter - 3, xPier + 3, yPierTop, zCenter + 3, pTravXY, pTravZY, pTravXZ, 'ashlar');
  fillBoxPainted(g, xPier - 2, yPierTop + 1, zCenter - 2, xPier + 2, yPierTop + 12, zCenter + 2, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  // Pinnacle cap
  for (let dy = 0; dy < 7; dy += 1) {
    const r = Math.max(0, Math.floor((6 - dy) / 2));
    fillBoxPainted(g, xPier - r, yPierTop + 13 + dy, zCenter - r, xPier + r, yPierTop + 13 + dy, zCenter + r, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  }
  setV(g, xPier, yPierTop + 20, zCenter, C_BRASS_BRIGHT, 'brass');
  setV(g, xPier, yPierTop + 21, zCenter, C_BRASS_BRIGHT, 'brass');

  // Swept arch flyer from pier to upper wall
  const steps = 18;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(xPier + (xWall - xPier) * t);
    const archRise = Math.sin(t * Math.PI) * 7;
    const y = Math.round((yPierTop - 4) + (yWallHit - (yPierTop - 4)) * t + archRise);
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dy = 0; dy <= 3; dy += 1) {
        setV(g, x, y + dy, zCenter + dz, pTrimXY(x, y + dy, zCenter + dz), 'ashlar');
      }
      setV(g, x, y + 4, zCenter + dz, C_TRAV_WARM, 'stone');
    }
  }
}

function buildFlyingButtressZ(g, xCenter, zPier, zWall, yBase, yPierTop, yWallHit) {
  fillBoxPainted(g, xCenter - 3, yBase, zPier - 3, xCenter + 3, yBase + 9, zPier + 3, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  fillBoxPainted(g, xCenter - 3, yBase + 10, zPier - 3, xCenter + 3, yPierTop, zPier + 3, pTravXY, pTravZY, pTravXZ, 'ashlar');
  fillBoxPainted(g, xCenter - 2, yPierTop + 1, zPier - 2, xCenter + 2, yPierTop + 12, zPier + 2, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  for (let dy = 0; dy < 7; dy += 1) {
    const r = Math.max(0, Math.floor((6 - dy) / 2));
    fillBoxPainted(g, xCenter - r, yPierTop + 13 + dy, zPier - r, xCenter + r, yPierTop + 13 + dy, zPier + r, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  }
  setV(g, xCenter, yPierTop + 20, zPier, C_BRASS_BRIGHT, 'brass');

  const steps = 18;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const z = Math.round(zPier + (zWall - zPier) * t);
    const archRise = Math.sin(t * Math.PI) * 7;
    const y = Math.round((yPierTop - 4) + (yWallHit - (yPierTop - 4)) * t + archRise);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = 0; dy <= 3; dy += 1) {
        setV(g, xCenter + dx, y + dy, z, pTrimZY(xCenter + dx, y + dy, z), 'ashlar');
      }
      setV(g, xCenter + dx, y + 4, z, C_TRAV_WARM, 'stone');
    }
  }
}

function buildStainedLancetZ(g, cx, y0, y1, zWall, zDepth, halfW, glassOffset) {
  const archBaseY = y1 - halfW - 2;
  for (let y = y0; y <= y1; y += 1) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      let inside = true;
      if (y > archBaseY) {
        const ny = (y - archBaseY) / (y1 - archBaseY);
        const nx = Math.abs(dx) / Math.max(1, halfW);
        if (nx * nx + ny * ny > 1.02) inside = false;
      }
      if (!inside) continue;
      const x = cx + dx;
      // Carve deep reveal
      for (let dz = 0; dz < zDepth; dz += 1) {
        const z = zWall + (zDepth > 0 ? -dz : dz);
        clearV(g, x, y, z);
      }
      const zGlass = zWall - zDepth + 1;
      const isLead = dx === 0 || (y - y0) % 7 === 0 || Math.abs(dx) === halfW;
      if (isLead) {
        setV(g, x, y, zGlass, C_BRASS, 'brass');
      } else {
        const bucket = (Math.floor((y - y0) / 5) + (dx > 0 ? 1 : 0) + glassOffset) % STAINED_GLASS.length;
        setV(g, x, y, zGlass, STAINED_GLASS[bucket], 'glass');
      }
    }
  }
  // Outer carved arch frame
  for (let dx = -halfW - 1; dx <= halfW + 1; dx += 1) {
    setV(g, cx + dx, y0 - 1, zWall + 1, C_TRAV_LIGHT, 'ashlar');
  }
  for (let y = y0; y <= archBaseY; y += 1) {
    setV(g, cx - halfW - 1, y, zWall + 1, C_TRAV_LIGHT, 'ashlar');
    setV(g, cx + halfW + 1, y, zWall + 1, C_TRAV_LIGHT, 'ashlar');
  }
}

function buildStainedLancetX(g, xWall, y0, y1, cz, xDir, halfW, glassOffset) {
  const archBaseY = y1 - halfW - 2;
  const depth = 4;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      let inside = true;
      if (y > archBaseY) {
        const ny = (y - archBaseY) / (y1 - archBaseY);
        const nz = Math.abs(dz) / Math.max(1, halfW);
        if (nz * nz + ny * ny > 1.02) inside = false;
      }
      if (!inside) continue;
      const z = cz + dz;
      for (let d = 0; d < depth; d += 1) {
        clearV(g, xWall - xDir * d, y, z);
      }
      const xGlass = xWall - xDir * (depth - 1);
      const isLead = dz === 0 || (y - y0) % 7 === 0 || Math.abs(dz) === halfW;
      if (isLead) {
        setV(g, xGlass, y, z, C_BRASS, 'brass');
      } else {
        const bucket = (Math.floor((y - y0) / 5) + (dz > 0 ? 2 : 0) + glassOffset) % STAINED_GLASS.length;
        setV(g, xGlass, y, z, STAINED_GLASS[bucket], 'glass');
      }
    }
  }
  // Sill & jamb trim
  for (let dz = -halfW - 1; dz <= halfW + 1; dz += 1) {
    setV(g, xWall + xDir, y0 - 1, cz + dz, C_TRAV_LIGHT, 'ashlar');
  }
  for (let y = y0; y <= archBaseY; y += 1) {
    setV(g, xWall + xDir, y, cz - halfW - 1, C_TRAV_LIGHT, 'ashlar');
    setV(g, xWall + xDir, y, cz + halfW + 1, C_TRAV_LIGHT, 'ashlar');
  }
}

function buildCathedralGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const cx = 100;
  const cz = 104;

  // 1. Stepped Basalt & Travertine Forecourt Plinth (y = 0..11)
  fillBoxPainted(g, 14, 0, 18, 186, 4, 212, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  fillBoxPainted(g, 22, 5, 24, 178, 8, 200, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  fillBoxPainted(g, 34, 9, 32, 166, 11, 186, pTravXY, pTravZY, pTravXZ, 'ashlar');

  // Monumental Front Approach Stairs (+Z)
  for (let s = 0; s < 7; s += 1) {
    const sy = 5 + s;
    const sz = 204 - s * 3;
    fillBoxPainted(g, 76, sy, sz - 2, 124, sy, sz, pTravXY, pTravZY, pTravXZ, 'ashlar');
  }

  // Flanking forecourt brazier lanterns (warm selective emissive_rune)
  for (const bx of [68, 132]) {
    fillBoxPainted(g, bx - 3, 5, 198, bx + 3, 18, 204, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
    fillBoxPainted(g, bx - 4, 19, 197, bx + 4, 20, 205, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
    fillBoxPainted(g, bx - 2, 21, 199, bx + 2, 25, 203, () => C_IRON, () => C_IRON, () => C_IRON, 'iron');
    fillBoxPainted(g, bx - 1, 22, 200, bx + 1, 24, 202, () => C_EMISSIVE, () => C_EMISSIVE, () => C_EMISSIVE, 'emissive_rune');
    fillBoxPainted(g, bx - 3, 26, 198, bx + 3, 27, 204, () => C_BRASS, () => C_BRASS, () => C_BRASS, 'brass');
  }

  // 2. Integrated DRY Empty Circular Plaza Basin/Font (ZERO water, ZERO blue/cyan voxels)
  const basinZ = 194;
  // Build stepped stone apron around the basin
  fillDisk(g, cx, basinZ, 5, 18, 0, pBasaltXZ, 'basalt');
  fillDisk(g, cx, basinZ, 6, 16, 0, pTravXZ, 'ashlar');
  // Carve hollow circular dry cavity down to y = 4
  for (let y = 5; y <= 12; y += 1) {
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        if (dx * dx + dz * dz <= 12 * 12) {
          clearV(g, cx + dx, y, basinZ + dz);
        }
      }
    }
  }
  // Dry inner stone floor & carved basin rim walls
  fillDisk(g, cx, basinZ, 4, 12, 0, pBasaltXZ, 'basalt');
  fillCylinderRing(g, cx, basinZ, 5, 11, 15, 12.2, pTrimXY, pTrimZY, 'ashlar');
  fillCylinderRing(g, cx, basinZ, 12, 12, 16, 11.8, pTravXY, pTravZY, 'ashlar');
  // Dry bronze drain rosette at center of empty basin
  fillDisk(g, cx, basinZ, 5, 3, 0, () => C_BRASS, 'brass');
  fillCylinderRing(g, cx, basinZ, 6, 11, 2.2, 0, () => C_BRASS, () => C_BRASS, 'brass');
  fillDisk(g, cx, basinZ, 12, 4.5, 0, pTrimXZ, 'ashlar');
  setV(g, cx, 13, basinZ, C_BRASS_BRIGHT, 'brass');

  // 3. Lower Crossing Base (Octagonal-to-Square Pendentive Mass, y = 12..86)
  fillBoxPainted(g, cx - 44, 12, cz - 44, cx + 44, 86, cz + 44, pTravXY, pTravZY, pTravXZ, 'ashlar');
  // Dark basalt dado band around crossing
  fillBoxPainted(g, cx - 45, 12, cz - 45, cx + 45, 22, cz + 45, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  // Cornice molding bands
  fillBoxPainted(g, cx - 46, 84, cz - 46, cx + 46, 88, cz + 46, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  // Diagonal chamfer cut on corners for authentic octagonal crossing transition
  for (let y = 12; y <= 88; y += 1) {
    for (let dz = -46; dz <= 46; dz += 1) {
      for (let dx = -46; dx <= 46; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 68) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }
  // Solid crossing core eliminates unseen interior faces while keeping exterior stained glass recessed

  // 4. TRUE Circular Domed Rotunda Drum (y = 86..138, rOuter = 39, rInner = 33)
  fillCylinderRing(g, cx, cz, 86, 136, 39, 32, pTravXY, pTravZY, 'ashlar');
  // Molded drum base ring & upper entablature cornice
  fillCylinderRing(g, cx, cz, 86, 91, 42, 32, pTrimXY, pTrimZY, 'ashlar');
  fillCylinderRing(g, cx, cz, 131, 135, 42, 32, pTrimXY, pTrimZY, 'ashlar');
  fillCylinderRing(g, cx, cz, 136, 138, 44, 32, pTrimXY, pTrimZY, 'ashlar');
  // Brass accent band around drum cornice
  fillCylinderRing(g, cx, cz, 135, 135, 43, 41, () => C_BRASS, () => C_BRASS, 'brass');

  // 12 engaged classical pilasters/buttress ribs + 12 recessed clerestory stained-glass windows
  for (let i = 0; i < 12; i += 1) {
    const angP = (i * Math.PI * 2) / 12;
    const px = Math.round(cx + Math.cos(angP) * 39.5);
    const pz = Math.round(cz + Math.sin(angP) * 39.5);
    for (let y = 90; y <= 134; y += 1) {
      for (let oz = -2; oz <= 2; oz += 1) {
        for (let ox = -2; ox <= 2; ox += 1) {
          if (ox * ox + oz * oz <= 5) {
            const c = (y >= 129 || y <= 93) ? C_TRAV_LIGHT : C_TRAV_WARM;
            setV(g, px + ox, y, pz + oz, c, 'ashlar');
          }
        }
      }
    }
    // Small brass finial pinnacle on each drum pilaster
    setV(g, px, 139, pz, C_TRAV_LIGHT, 'ashlar');
    setV(g, px, 140, pz, C_TRAV_LIGHT, 'ashlar');
    setV(g, px, 141, pz, C_BRASS_BRIGHT, 'brass');

    // Clerestory arched stained-glass window midway between pilasters
    const angW = ((i + 0.5) * Math.PI * 2) / 12;
    for (let y = 98; y <= 124; y += 1) {
      const archT = Math.max(0, (y - 117) / 7);
      const halfSpan = 0.11 * Math.sqrt(Math.max(0, 1 - archT * archT));
      for (let s = -4; s <= 4; s += 1) {
        const a = angW + (s / 4) * halfSpan;
        for (let r = 32; r <= 40; r += 0.7) {
          clearV(g, cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
        }
        const gx = cx + Math.cos(a) * 35.5;
        const gz = cz + Math.sin(a) * 35.5;
        if (Math.abs(s) === 4 || s === 0 || (y - 98) % 8 === 0) {
          setV(g, gx, y, gz, C_BRASS, 'brass');
        } else {
          const gColor = STAINED_GLASS[(i + Math.floor((y - 98) / 5)) % STAINED_GLASS.length];
          setV(g, gx, y, gz, gColor, 'glass');
        }
      }
    }
  }

  // 5. Ribbed Verdigris-Copper Dome (y = 138..187)
  const domeBaseY = 138;
  const domeH = 49;
  const domeR = 40;
  for (let y = 0; y <= domeH; y += 1) {
    const t = y / domeH;
    // Slightly pointed Renaissance dome curve
    const rOuter = domeR * Math.pow(Math.max(0, Math.cos(t * Math.PI * 0.46)), 0.88);
    if (rOuter < 8) break;
    const rInner = Math.max(0, rOuter - 3.2);
    const wy = domeBaseY + y;
    const rx = Math.ceil(rOuter + 1);
    for (let dz = -rx; dz <= rx; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOuter && d >= rInner) {
          const fn = pickOrthoWall(dx, dz, pCopperXY, pCopperZY);
          const isBand = y % 12 === 0 || y === 1;
          const col = isBand ? C_COPPER_DARK : fn(cx + dx, wy, cz + dz);
          setV(g, cx + dx, wy, cz + dz, col, 'copper_verdigris');
        }
      }
    }
    // 16 raised meridional gilded brass & verdigris ribs
    for (let rib = 0; rib < 16; rib += 1) {
      const ra = (rib * Math.PI * 2) / 16;
      const rxPos = cx + Math.cos(ra) * (rOuter + 0.6);
      const rzPos = cz + Math.sin(ra) * (rOuter + 0.6);
      const mat = rib % 2 === 0 ? 'brass' : 'copper_verdigris';
      const col = rib % 2 === 0 ? C_BRASS : C_COPPER_LIGHT;
      setV(g, rxPos, wy, rzPos, col, mat);
      setV(g, cx + Math.cos(ra) * (rOuter + 1.2), wy, cz + Math.sin(ra) * (rOuter + 1.2), col, mat);
    }
  }

  // 6. Gilded Bronze Cupola Lantern (y = 184..229)
  fillCylinderRing(g, cx, cz, 183, 188, 12.5, 6, pTrimXY, pTrimZY, 'ashlar');
  fillCylinderRing(g, cx, cz, 188, 189, 13.5, 6, () => C_BRASS, () => C_BRASS, 'brass');
  // 8 lantern colonnettes surrounding selective warm emissive_rune sanctuary core
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI * 2) / 8;
    const lx = Math.round(cx + Math.cos(a) * 9.5);
    const lz = Math.round(cz + Math.sin(a) * 9.5);
    for (let y = 189; y <= 203; y += 1) {
      setV(g, lx, y, lz, C_BRASS, 'brass');
      setV(g, lx + Math.round(Math.cos(a)), y, lz + Math.round(Math.sin(a)), C_BRASS_BRIGHT, 'brass');
    }
  }
  fillCylinderRing(g, cx, cz, 190, 201, 4.5, 0, () => C_EMISSIVE, () => C_EMISSIVE, 'emissive_rune');
  fillCylinderRing(g, cx, cz, 202, 204, 11.5, 0, () => C_BRASS, () => C_BRASS, 'brass');
  // Mini ribbed cupola cap
  for (let y = 0; y <= 14; y += 1) {
    const r = Math.max(0, 10.5 * Math.cos((y / 14) * Math.PI * 0.5));
    fillDisk(g, cx, cz, 205 + y, r, Math.max(0, r - 2), () => C_COPPER_LIGHT, 'copper_verdigris');
    if (y % 4 === 0) fillCylinderRing(g, cx, cz, 205 + y, 205 + y, r + 0.5, Math.max(0, r - 1), () => C_BRASS, () => C_BRASS, 'brass');
  }
  // Soaring brass finial cross spire
  for (let y = 218; y <= 229; y += 1) {
    setV(g, cx, y, cz, C_BRASS_BRIGHT, 'brass');
  }
  fillBoxPainted(g, cx - 3, 224, cz, cx + 3, 225, cz, () => C_BRASS_BRIGHT, () => C_BRASS_BRIGHT, () => C_BRASS_BRIGHT, 'brass');
  fillDisk(g, cx, cz, 219, 2.2, 0, () => C_BRASS, 'brass');

  // 7. Grand Colonnaded Front Portico Nave (+Z, z = 132..182)
  // Main Nave Hall
  fillBoxPainted(g, cx - 28, 12, 132, cx + 28, 92, 170, pTravXY, pTravZY, pTravXZ, 'ashlar');
  fillBoxPainted(g, cx - 29, 12, 132, cx + 29, 20, 170, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  // Hollow nave interior
  for (let y = 14; y <= 84; y += 1) {
    for (let z = 130; z <= 162; z += 1) {
      for (let x = cx - 21; x <= cx + 21; x += 1) clearV(g, x, y, z);
    }
  }
  // Pitched Crimson/Terracotta Nave Roof (y = 92..116)
  for (let ry = 0; ry <= 24; ry += 1) {
    const hw = Math.max(0, 31 - ry * 1.28);
    const xL = Math.round(cx - hw);
    const xR = Math.round(cx + hw);
    fillBoxPainted(g, xL, 92 + ry, 132, xR, 92 + ry, 170, pTerraXY, pTerraZY, pTerraXZ, 'terracotta');
  }
  // Gilded brass ridge cresting
  fillBoxPainted(g, cx - 1, 117, 133, cx + 1, 119, 169, () => C_BRASS, () => C_BRASS, () => C_BRASS, 'brass');

  // Flanking Side Aisles (x = 52..72 and 128..148)
  for (const side of [-1, 1]) {
    const ax0 = side < 0 ? 52 : 128;
    const ax1 = side < 0 ? 72 : 148;
    fillBoxPainted(g, ax0, 12, 134, ax1, 52, 166, pTravXY, pTravZY, pTravXZ, 'ashlar');
    fillBoxPainted(g, ax0 - (side < 0 ? 1 : 0), 12, 134, ax1 + (side > 0 ? 1 : 0), 20, 166, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
    // Low shed terracotta roof
    for (let s = 0; s <= 12; s += 1) {
      const y = 52 + s;
      const sx0 = side < 0 ? ax0 + s * 1.4 : ax0;
      const sx1 = side < 0 ? ax1 : ax1 - s * 1.4;
      fillBoxPainted(g, sx0, y, 134, sx1, y, 166, pTerraXY, pTerraZY, pTerraXZ, 'terracotta');
    }
    // Side aisle stained-glass lancets
    for (const wz of [144, 156]) {
      buildStainedLancetX(g, side < 0 ? ax0 : ax1, 24, 46, wz, side, 3, side < 0 ? 1 : 4);
    }
    // Front aisle lancet
    buildStainedLancetZ(g, side < 0 ? 62 : 138, 24, 46, 166, 4, 3, side < 0 ? 2 : 5);
  }

  // Grand Portico Facade (+Z, z = 168..184)
  // Deeply recessed 14-voxel arched entrance portal
  const pArchX = 12;
  const pArchBaseY = 40;
  const pArchTopY = 54;
  for (let y = 12; y <= pArchTopY; y += 1) {
    for (let dx = -pArchX; dx <= pArchX; dx += 1) {
      let inArch = true;
      if (y > pArchBaseY) {
        const ny = (y - pArchBaseY) / (pArchTopY - pArchBaseY);
        const nx = Math.abs(dx) / pArchX;
        if (nx * nx + ny * ny > 1.0) inArch = false;
      }
      if (!inArch) continue;
      // Carve 14 voxels deep into nave front
      for (let z = 158; z <= 172; z += 1) {
        clearV(g, cx + dx, y, z);
      }
    }
  }
  // Stepped carved archivolts framing the portal
  for (let step = 0; step < 3; step += 1) {
    const radX = pArchX + step * 2;
    const radY = (pArchTopY - pArchBaseY) + step * 2;
    const zArch = 169 + step;
    for (let ang = 0; ang <= 180; ang += 2) {
      const r = (ang * Math.PI) / 180;
      const ax = Math.round(cx + Math.cos(r) * radX);
      const ay = Math.round(pArchBaseY + Math.sin(r) * radY);
      setV(g, ax, ay, zArch, step === 1 ? C_BRASS : C_TRAV_LIGHT, step === 1 ? 'brass' : 'ashlar');
      setV(g, ax, ay + 1, zArch, C_TRAV_LIGHT, 'ashlar');
    }
  }
  // Double Dark-Oak Doors recessed at z = 159
  fillBoxPainted(g, cx - 10, 12, 159, cx + 10, 42, 161, pWoodXY, pWoodXY, pWoodXY, 'timber');
  fillBoxPainted(g, cx - 1, 12, 162, cx + 1, 42, 162, () => C_WOOD_DARK, () => C_WOOD_DARK, () => C_WOOD_DARK, 'timber');
  // Brass door ring knockers & studs
  for (const sy of [18, 26, 34]) {
    for (const sx of [-7, -4, 4, 7]) {
      setV(g, cx + sx, sy, 162, C_BRASS_BRIGHT, 'brass');
    }
  }

  // 6 Monumental Classical Portico Columns across z = 180
  const colXs = [68, 80, 91, 109, 120, 132];
  for (const colX of colXs) {
    // Basalt plinth base
    fillBoxPainted(g, colX - 3, 12, 177, colX + 3, 16, 183, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
    // Fluted cylindrical shaft
    fillCylinderRing(g, colX, 180, 17, 63, 2.6, 0, pTrimXY, pTrimZY, 'ashlar');
    // Carved capital
    fillBoxPainted(g, colX - 3, 64, 177, colX + 3, 67, 183, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
    fillBoxPainted(g, colX - 3, 66, 177, colX + 3, 66, 183, () => C_BRASS, () => C_BRASS, () => C_BRASS, 'brass');
  }
  // Portico Entablature & Frieze (y = 68..76)
  fillBoxPainted(g, 63, 68, 170, 137, 76, 184, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  fillBoxPainted(g, 62, 72, 185, 138, 72, 185, () => C_BRASS, () => C_BRASS, () => C_BRASS, 'brass');
  // Classical Triangular Pediment (y = 77..101)
  for (let py = 0; py <= 24; py += 1) {
    const hw = Math.round(37 - py * 1.54);
    if (hw < 0) break;
    fillBoxPainted(g, cx - hw, 77 + py, 170, cx + hw, 77 + py, 182, pTravXY, pTravZY, pTravXZ, 'ashlar');
    // Raking cornice edge
    fillBoxPainted(g, cx - hw - 1, 77 + py, 183, cx - hw + 1, 77 + py, 184, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
    fillBoxPainted(g, cx + hw - 1, 77 + py, 183, cx + hw + 1, 77 + py, 184, pTrimXY, pTrimZY, pTrimXZ, 'ashlar');
  }
  // Gilded brass sunburst emblem in pediment tympanum
  for (let ang = 0; ang < 360; ang += 30) {
    const r = (ang * Math.PI) / 180;
    drawLine3D(g, cx, 85, 183, cx + Math.cos(r) * 7, 85 + Math.sin(r) * 5, 183, 0, C_BRASS_BRIGHT, 'brass');
  }
  fillDisk(g, cx, 183, 85, 2.2, 0, () => C_EMISSIVE, 'emissive_rune');
  // Pediment apex brass finial
  for (let y = 102; y <= 111; y += 1) setV(g, cx, y, 183, C_BRASS_BRIGHT, 'brass');

  // Monumental Stained-Glass Rose Window above the portal (y = 74, visible inside portico back wall)
  const roseY = 74;
  const roseR = 11;
  for (let dy = -roseR; dy <= roseR; dy += 1) {
    for (let dx = -roseR; dx <= roseR; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= roseR) {
        for (let z = 162; z <= 171; z += 1) clearV(g, cx + dx, roseY + dy, z);
        if (dist > roseR - 1.5 || Math.abs(dist - 5.5) < 0.8) {
          setV(g, cx + dx, roseY + dy, 166, C_BRASS, 'brass');
        } else if (dist < 2.5) {
          setV(g, cx + dx, roseY + dy, 166, C_EMISSIVE, 'emissive_rune');
        } else {
          const ang = Math.atan2(dy, dx) + Math.PI;
          const spoke = Math.abs(((ang / (Math.PI / 4)) % 1) - 0.5) < 0.08;
          if (spoke) {
            setV(g, cx + dx, roseY + dy, 166, C_BRASS_BRIGHT, 'brass');
          } else {
            const idx = Math.floor((ang / (Math.PI * 2)) * STAINED_GLASS.length) % STAINED_GLASS.length;
            setV(g, cx + dx, roseY + dy, 166, STAINED_GLASS[idx], 'glass');
          }
        }
      }
    }
  }

  // Heraldic crimson banners flanking portico entrance
  for (const bx of [74, 126]) {
    fillBoxPainted(g, bx - 2, 34, 175, bx + 2, 62, 175, () => C_CLOTH, () => C_CLOTH, () => C_CLOTH, 'cloth');
    fillBoxPainted(g, bx - 2, 34, 175, bx + 2, 36, 175, () => C_BRASS_BRIGHT, () => C_BRASS_BRIGHT, () => C_BRASS_BRIGHT, 'brass');
  }

  // 8. Asymmetric / Varied Transept Wings (+X and -X)
  // West Wing (-X, x = 22..64, z = 82..126)
  fillBoxPainted(g, 22, 12, 82, 64, 86, 126, pTravXY, pTravZY, pTravXZ, 'ashlar');
  fillBoxPainted(g, 21, 12, 81, 64, 20, 127, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  for (let ry = 0; ry <= 22; ry += 1) {
    const hw = Math.max(0, 23 - ry * 1.05);
    fillBoxPainted(g, 22, 86 + ry, cz - hw, 64, 86 + ry, cz + hw, pTerraXY, pTerraZY, pTerraXZ, 'terracotta');
  }
  fillBoxPainted(g, 22, 108, cz - 1, 64, 110, cz + 1, () => C_BRASS, () => C_BRASS, () => C_BRASS, 'brass');
  // West facade grand lancets
  buildStainedLancetX(g, 22, 26, 72, cz - 10, -1, 4, 0);
  buildStainedLancetX(g, 22, 26, 78, cz, -1, 5, 3);
  buildStainedLancetX(g, 22, 26, 72, cz + 10, -1, 4, 6);
  // West flying buttresses
  buildFlyingButtressZ(g, 34, 72, 83, 12, 56, 80);
  buildFlyingButtressZ(g, 50, 72, 83, 12, 56, 80);
  buildFlyingButtressZ(g, 34, 136, 125, 12, 56, 80);

  // East Wing (+X, x = 136..182, z = 80..128) - slightly longer choir transept
  fillBoxPainted(g, 136, 12, 80, 182, 88, 128, pTravXY, pTravZY, pTravXZ, 'ashlar');
  fillBoxPainted(g, 136, 12, 79, 183, 20, 129, pBasaltXY, pBasaltZY, pBasaltXZ, 'basalt');
  for (let ry = 0; ry <= 23; ry += 1) {
    const hw = Math.max(0, 25 - ry * 1.08);
    fillBoxPainted(g, 136, 88 + ry, cz - hw, 182, 88 + ry, cz + hw, pTerraXY, pTerraZY, pTerraXZ, 'terracotta');
  }
  fillBoxPainted(g, 136, 111, cz - 1, 182, 113, cz + 1, () => C_BRASS, () => C_BRASS, () => C_BRASS, 'brass');
  buildStainedLancetX(g, 182, 26, 74, cz - 11, 1, 4, 1);
  buildStainedLancetX(g, 182, 26, 80, cz, 1, 5, 4);
  buildStainedLancetX(g, 182, 26, 74, cz + 11, 1, 4, 7);
  // East flying buttresses
  buildFlyingButtressZ(g, 154, 138, 127, 12, 56, 82);
  buildFlyingButtressZ(g, 170, 138, 127, 12, 56, 82);
  buildFlyingButtressX(g, 192, 181, cz, 12, 50, 74);

  // Asymmetric Octagonal Bell Campanile Turret on NE shoulder (breaks silhouette symmetry)
  const bellX = 158;
  const bellZ = 66;
  fillCylinderRing(g, bellX, bellZ, 12, 102, 12, 0, pTravXY, pTravZY, 'ashlar');
  fillCylinderRing(g, bellX, bellZ, 103, 132, 12, 7, pTravXY, pTravZY, 'ashlar');
  fillCylinderRing(g, bellX, bellZ, 12, 24, 13.5, 0, pBasaltXY, pBasaltZY, 'basalt');
  fillCylinderRing(g, bellX, bellZ, 128, 134, 13.5, 7, pTrimXY, pTrimZY, 'ashlar');
  // Open belfry arches with hanging bronze bell
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    for (let y = 104; y <= 122; y += 1) {
      for (let s = -3; s <= 3; s += 1) {
        const px = Math.round(bellX + Math.cos(a) * 10 - Math.sin(a) * s);
        const pz = Math.round(bellZ + Math.sin(a) * 10 + Math.cos(a) * s);
        clearV(g, px, y, pz);
        clearV(g, px + Math.round(Math.cos(a)), y, pz + Math.round(Math.sin(a)));
      }
    }
  }
  fillCylinderRing(g, bellX, bellZ, 108, 118, 3.8, 1.5, () => C_BRASS, () => C_BRASS, 'brass');
  fillDisk(g, bellX, bellZ, 107, 4.5, 2, () => C_BRASS_BRIGHT, 'brass');
  // Pyramidal verdigris copper campanile spire
  for (let sy = 0; sy <= 30; sy += 1) {
    const r = Math.max(0, 13 * (1 - sy / 30));
    fillDisk(g, bellX, bellZ, 134 + sy, r, Math.max(0, r - 2), pCopperXZ, 'copper_verdigris');
  }
  for (let y = 164; y <= 174; y += 1) setV(g, bellX, y, bellZ, C_BRASS_BRIGHT, 'brass');

  // 9. Semicircular Apse at BACK (-Z, czApse = 68, projecting to z = 26)
  const apseZ = 68;
  fillCylinderRing(g, cx, apseZ, 12, 86, 33, 27, pTravXY, pTravZY, 'ashlar');
  fillCylinderRing(g, cx, apseZ, 12, 22, 35, 27, pBasaltXY, pBasaltZY, 'basalt');
  fillCylinderRing(g, cx, apseZ, 84, 88, 36, 27, pTrimXY, pTrimZY, 'ashlar');
  // Ambulatory lower curved ring projecting further back
  fillCylinderRing(g, cx, apseZ, 12, 46, 41, 32, pTravXY, pTravZY, 'ashlar');
  fillCylinderRing(g, cx, apseZ, 12, 20, 42.5, 32, pBasaltXY, pBasaltZY, 'basalt');
  // Trim north/back half only cleanly
  for (let y = 47; y <= 88; y += 1) {
    // 5 radial apse pilasters + 5 tall stained-glass lancets on -Z arc
    for (let k = 0; k < 5; k += 1) {
      const a = Math.PI + (k + 0.5) * (Math.PI / 5);
      const px = cx + Math.cos(a) * 34;
      const pz = apseZ + Math.sin(a) * 34;
      setV(g, px, y, pz, C_TRAV_LIGHT, 'ashlar');
      setV(g, px + Math.cos(a), y, pz + Math.sin(a), C_TRAV_LIGHT, 'ashlar');
    }
  }
  for (let k = 0; k < 5; k += 1) {
    const a = Math.PI + (k + 0.5) * (Math.PI / 5);
    const wa = a - Math.PI / 10;
    if (wa <= Math.PI + 0.1 || wa >= Math.PI * 2 - 0.1) continue;
    for (let y = 52; y <= 78; y += 1) {
      for (let s = -3; s <= 3; s += 1) {
        const aa = wa + s * 0.032;
        for (let r = 26; r <= 35; r += 0.8) {
          clearV(g, cx + Math.cos(aa) * r, y, apseZ + Math.sin(aa) * r);
        }
        const gx = cx + Math.cos(aa) * 30;
        const gz = apseZ + Math.sin(aa) * 30;
        if (Math.abs(s) === 3 || s === 0) setV(g, gx, y, gz, C_BRASS, 'brass');
        else setV(g, gx, y, gz, STAINED_GLASS[(k + Math.floor((y - 52) / 5)) % STAINED_GLASS.length], 'glass');
      }
    }
  }
  // Conical terracotta & verdigris half-dome apse roof (y = 88..116)
  for (let ry = 0; ry <= 28; ry += 1) {
    const r = Math.max(0, 35 * (1 - ry / 30));
    const y = 88 + ry;
    for (let dz = -Math.ceil(r); dz <= 6; dz += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const mat = ry % 7 === 0 ? 'copper_verdigris' : 'terracotta';
          const col = ry % 7 === 0 ? C_COPPER_LIGHT : pTerraXZ(cx + dx, y, apseZ + dz);
          setV(g, cx + dx, y, apseZ + dz, col, mat);
        }
      }
    }
  }
  for (let y = 115; y <= 123; y += 1) setV(g, cx, y, apseZ, C_BRASS_BRIGHT, 'brass');

  // Ensure lower nave/crossing joints and outer perimeter have zero floating parts
  g.pruneFloatingVoxels({ keepLargestOnly: true });

  return g;
}

const FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'forecourt_dry_basin',
    kind: 'circular_plaza_basin',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    centerM: Object.freeze([0, 0.3125, 5.125]),
    innerRadiusM: 0.75,
    outerRadiusM: 1.0,
    floorYM: 0.25,
    rimYM: 0.75,
  }),
]);

let _cachedBounds = null;

function computeDefaultBounds() {
  return {
    min: { x: -5.375, y: 0, z: -5.875 },
    max: { x: 5.5, y: 14.375, z: 6.25 },
  };
}

export function build(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const grid = buildCathedralGrid();
  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel,
    aoStrength: 0.92,
    heightGroundShade: 0.09,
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
    footprintShape: 'cruciform_forecourt',
    material: 'basalt',
    grounded: true,
  }),
  slopeBearing: Object.freeze({
    maxGradeDeg: 8,
    skirtDepthMeters: 0.5,
  }),
  fluidContainers: FLUID_CONTAINERS,
  atomicSpec: Object.freeze({
    style: 'classical_domed_cathedral_rotunda',
    dryBasinOnly: true,
    stainedGlassHues: STAINED_GLASS.length,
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
