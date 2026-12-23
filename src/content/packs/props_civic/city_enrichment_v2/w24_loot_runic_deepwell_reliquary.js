/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_loot_runic_deepwell_reliquary.js
 * Wave-25C2 rebuild of mc_loot_runic_deepwell_reliquary.
 * Architectural stone reliquary chest with stepped carved basalt plinth,
 * arched/gabled vaulted stone lid, recessed cyan/amber emissive rune channels,
 * beveled granite trim, riveted brass clasps with keyhole, and brass finials.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_loot_runic_deepwell_reliquary';
const VS = 0.012;

const MATERIALS = [
  'stone',
  'ashlar',
  'brass',
  'iron',
  'emissive_rune',
];

export const atomicSpec = {
  id: entryId,
  name: 'Runic Deepwell Reliquary',
  category: 'props_civic',
  voxelSizeMeters: VS,
  silhouette: 'stepped basalt plinth, beveled ashlar vault chest, arched gabled lid with brass corner finials and recessed rune channels',
  materials: MATERIALS,
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(ctx = {}) {
  const W = 92;
  const H = 82;
  const D = 68;
  const grid = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIALS,
  });

  const cx = 45;
  const cz = 33;

  // Palette (integer hex only)
  const BASALT_DARK = 0x262a33;
  const BASALT_MID = 0x353a46;
  const BASALT_LIGHT = 0x464d5c;
  const ASHLAR_BASE = 0x5f6775;
  const ASHLAR_TRIM = 0x7d8594;
  const ASHLAR_CAP = 0x8f96a4;
  const BRASS_DARK = 0x8c661c;
  const BRASS_MID = 0xc49535;
  const BRASS_HI = 0xe6be62;
  const IRON_DARK = 0x1b1e24;
  const IRON_MID = 0x343942;
  const RUNE_CYAN_CORE = 0x4de6ff;
  const RUNE_CYAN_EDGE = 0x199ec2;
  const RUNE_AMBER_CORE = 0xffbd3b;
  const RUNE_AMBER_EDGE = 0xc97612;

  const paintBasalt = paint('ashlar', BASALT_MID, { blockW: 10, courseH: 4, variance: 0.09 });
  const paintAshlarXY = paint('ashlar', ASHLAR_BASE, { plane: 'xy', blockW: 12, courseH: 5, variance: 0.08 });
  const paintAshlarZY = paint('ashlar', ASHLAR_BASE, { plane: 'zy', blockW: 10, courseH: 5, variance: 0.08 });
  const paintAshlarXZ = paint('ashlar', ASHLAR_BASE, { plane: 'xz', blockW: 10, blockD: 8, variance: 0.07 });
  const paintTrim = paint('ashlar', ASHLAR_TRIM, { blockW: 8, courseH: 3, variance: 0.05 });
  const paintBrass = paint('metal', BRASS_MID, { variance: 0.06 });

  function setBoxChamferXZ(x0, x1, y0, y1, z0, z1, chamfer, colorFn, mat) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          const dx = Math.min(x - x0, x1 - x);
          const dz = Math.min(z - z0, z1 - z);
          if (dx + dz < chamfer) continue;
          const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
          grid.set(x, y, z, c, mat);
        }
      }
    }
  }

  function setFinial(fx, baseY, fz, height) {
    // Turned brass urn/lotus finial with dark bronze collar rings
    for (let dy = 0; dy <= height; dy++) {
      const y = baseY + dy;
      const t = dy / Math.max(1, height);
      let r = 0;
      let col = BRASS_MID;
      let mat = 'brass';
      if (dy <= 1) {
        r = 3;
        col = BRASS_DARK;
      } else if (dy === 2) {
        r = 2;
        col = IRON_MID;
        mat = 'iron';
      } else if (t < 0.48) {
        r = 3;
        col = dy % 2 === 0 ? BRASS_HI : BRASS_MID;
      } else if (t < 0.65) {
        r = 2;
        col = BRASS_DARK;
      } else if (t < 0.85) {
        r = 1;
        col = BRASS_MID;
      } else {
        r = 0;
        col = BRASS_HI;
      }
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dz * dz <= r * r + (r >= 2 ? 1 : 0)) {
            const shade = (dx + dz < 0 && r > 0) ? BRASS_HI : col;
            grid.set(fx + dx, y, fz + dz, dy === 2 ? col : shade, mat);
          }
        }
      }
    }
  }

  // 1. Stepped carved basalt/stone plinth (y = 0..10)
  // Wide bottom footing flush on y = 0
  setBoxChamferXZ(7, 83, 0, 2, 7, 59, 4, (x, y, z) => {
    if (y === 0) return BASALT_DARK;
    return paintBasalt(x, y, z);
  }, 'stone');

  // Corner lion-paw / buttress toes on bottom step
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * 36;
      const bz = cz + sz * 24;
      grid.box(bx - 3, 0, bz - 3, bx + 3, 4, bz + 3, BASALT_LIGHT, 'stone');
      grid.box(bx - 2, 0, bz - 2, bx + 2, 5, bz + 2, ASHLAR_TRIM, 'ashlar');
    }
  }

  // Shadow groove (y = 3)
  setBoxChamferXZ(10, 80, 3, 3, 10, 56, 3, BASALT_DARK, 'stone');

  // Middle beveled ashlar molding tier (y = 4..7)
  setBoxChamferXZ(9, 81, 4, 6, 9, 57, 3, paintTrim, 'ashlar');
  setBoxChamferXZ(11, 79, 7, 7, 11, 55, 2, ASHLAR_CAP, 'ashlar');

  // Upper collar step (y = 8..10)
  setBoxChamferXZ(12, 78, 8, 10, 12, 54, 2, paintBasalt, 'stone');

  // 2. Main reliquary body (y = 11..39)
  const bx0 = 14;
  const bx1 = 76;
  const bz0 = 14;
  const bz1 = 52;
  const by0 = 11;
  const by1 = 39;

  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        const onZFace = (z === bz0 || z === bz1);
        const onXFace = (x === bx0 || x === bx1);
        const c = onXFace ? paintAshlarZY(x, y, z)
          : onZFace ? paintAshlarXY(x, y, z)
          : ASHLAR_BASE;
        grid.set(x, y, z, c, 'ashlar');
      }
    }
  }

  // Lower brass trim band encircling body base (y = 12..13)
  for (let z = bz0 - 1; z <= bz1 + 1; z++) {
    for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const edge = (x === bx0 - 1 || x === bx1 + 1 || z === bz0 - 1 || z === bz1 + 1);
      if (!edge) continue;
      grid.set(x, 12, z, BRASS_DARK, 'brass');
      grid.set(x, 13, z, paintBrass(x, 13, z), 'brass');
    }
  }

  // Glowing cyan rune belt channel around waist (y = 35..36), recessed 1 voxel
  for (let z = bz0; z <= bz1; z++) {
    for (let x = bx0; x <= bx1; x++) {
      const edge = (x === bx0 || x === bx1 || z === bz0 || z === bz1);
      if (!edge) continue;
      // Carve 1 voxel deeper on straight runs
      const nearCorner = (x <= bx0 + 5 || x >= bx1 - 5) && (z <= bz0 + 5 || z >= bz1 - 5);
      if (nearCorner) continue;
      const inX = (z === bz0 || z === bz1);
      const runCoord = inX ? x : z;
      const isAmberTick = (runCoord % 8 === 0);
      grid.set(x, 35, z, isAmberTick ? RUNE_AMBER_EDGE : RUNE_CYAN_EDGE, 'emissive_rune');
      grid.set(x, 36, z, isAmberTick ? RUNE_AMBER_CORE : RUNE_CYAN_CORE, 'emissive_rune');
    }
  }

  // Recessed dark border flanking the rune belt
  for (let z = bz0 - 1; z <= bz1 + 1; z++) {
    for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const edge = (x === bx0 - 1 || x === bx1 + 1 || z === bz0 - 1 || z === bz1 + 1);
      if (!edge) continue;
      grid.set(x, 34, z, BASALT_DARK, 'stone');
      grid.set(x, 37, z, ASHLAR_TRIM, 'ashlar');
    }
  }

  // Heavy beveled corner buttress pilasters (protruding 2-3 voxels)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px0 = sx < 0 ? bx0 - 3 : bx1 - 3;
      const px1 = sx < 0 ? bx0 + 3 : bx1 + 3;
      const pz0 = sz < 0 ? bz0 - 3 : bz1 - 3;
      const pz1 = sz < 0 ? bz0 + 3 : bz1 + 3;

      for (let y = 10; y <= 40; y++) {
        for (let z = pz0; z <= pz1; z++) {
          for (let x = px0; x <= px1; x++) {
            const dx = Math.min(x - px0, px1 - x);
            const dz = Math.min(z - pz0, pz1 - z);
            if (dx + dz === 0) continue; // chamfer outer corner
            const isBand = (y === 12 || y === 13 || y === 24 || y === 34 || y === 38);
            if (isBand && (x === px0 || x === px1 || z === pz0 || z === pz1)) {
              grid.set(x, y, z, y === 24 ? BRASS_HI : BRASS_MID, 'brass');
            } else if ((dx === 0 || dz === 0) && y % 6 === 0) {
              grid.set(x, y, z, ASHLAR_CAP, 'ashlar');
            } else {
              grid.set(x, y, z, paintBasalt(x, y, z), 'stone');
            }
          }
        }
      }

      // Vertical brass inlay strip on outer face of each pilaster
      const ix = sx < 0 ? px0 : px1;
      const iz = sz < 0 ? pz0 : pz1;
      const mx = sx < 0 ? px0 + 2 : px1 - 2;
      const mz = sz < 0 ? pz0 + 2 : pz1 - 2;
      for (let y = 14; y <= 37; y++) {
        grid.set(ix, y, mz, y % 4 === 0 ? BRASS_HI : BRASS_MID, 'brass');
        grid.set(mx, y, iz, y % 4 === 0 ? BRASS_HI : BRASS_MID, 'brass');
      }
    }
  }

  // Helper to carve recessed rune panel with cyan channels + amber diamond nexus
  function carveRunePanelFrontBack(zOuter, zDir) {
    // Two flanking rune niches on front/back
    const panelCenters = [cx - 17, cx + 17];
    for (const pcx of panelCenters) {
      // Beveled stone frame around niche
      for (let y = 15; y <= 32; y++) {
        for (let x = pcx - 8; x <= pcx + 8; x++) {
          const isFrame = (x === pcx - 8 || x === pcx + 8 || y === 15 || y === 32);
          const isInnerRim = (x === pcx - 7 || x === pcx + 7 || y === 16 || y === 31);
          if (isFrame) {
            grid.set(x, y, zOuter + zDir, ASHLAR_CAP, 'ashlar');
          } else if (isInnerRim) {
            grid.set(x, y, zOuter, BASALT_DARK, 'stone');
          } else {
            // Deeply recessed basalt backing
            grid.set(x, y, zOuter, 0x000000, 'stone'); // cleared below
            grid.clear(x, y, zOuter);
            grid.set(x, y, zOuter - zDir, BASALT_DARK, 'stone');
          }
        }
      }
      // Glowing cyan geometric rune channels inside recessed niche
      for (let y = 17; y <= 30; y++) {
        for (let x = pcx - 6; x <= pcx + 6; x++) {
          const dx = Math.abs(x - pcx);
          const dy = Math.abs(y - 23.5);
          const manhattan = dx + dy;
          if (manhattan >= 3.2 && manhattan <= 4.8) {
            // Outer glowing amber diamond
            grid.set(x, y, zOuter - zDir, manhattan < 4.0 ? RUNE_AMBER_CORE : RUNE_AMBER_EDGE, 'emissive_rune');
          } else if (dx <= 1 && (y >= 17 && y <= 30)) {
            // Vertical cyan deepwell shaft
            grid.set(x, y, zOuter - zDir, dx === 0 ? RUNE_CYAN_CORE : RUNE_CYAN_EDGE, 'emissive_rune');
          } else if (dy <= 0.8 && dx >= 2) {
            // Horizontal cyan arms
            grid.set(x, y, zOuter - zDir, RUNE_CYAN_EDGE, 'emissive_rune');
          }
        }
      }
      // Amber keystone pixel right at center
      grid.set(pcx, 23, zOuter - zDir, RUNE_AMBER_CORE, 'emissive_rune');
      grid.set(pcx, 24, zOuter - zDir, RUNE_AMBER_CORE, 'emissive_rune');
    }
  }

  carveRunePanelFrontBack(bz1, 1);  // Front (+Z)
  carveRunePanelFrontBack(bz0, -1); // Back (-Z)

  // Side recessed rune niches (+X and -X)
  function carveRunePanelSide(xOuter, xDir) {
    for (let y = 15; y <= 32; y++) {
      for (let z = cz - 9; z <= cz + 9; z++) {
        const isFrame = (z === cz - 9 || z === cz + 9 || y === 15 || y === 32);
        const isInnerRim = (z === cz - 8 || z === cz + 8 || y === 16 || y === 31);
        if (isFrame) {
          grid.set(xOuter + xDir, y, z, ASHLAR_CAP, 'ashlar');
        } else if (isInnerRim) {
          grid.set(xOuter, y, z, BASALT_DARK, 'stone');
        } else {
          grid.clear(xOuter, y, z);
          grid.set(xOuter - xDir, y, z, BASALT_DARK, 'stone');
        }
      }
    }
    for (let y = 17; y <= 30; y++) {
      for (let z = cz - 7; z <= cz + 7; z++) {
        const dz = Math.abs(z - cz);
        const dy = Math.abs(y - 23.5);
        const m = dz + dy;
        if (m <= 2.3) {
          grid.set(xOuter - xDir, y, z, RUNE_AMBER_CORE, 'emissive_rune');
        } else if (Math.abs(m - 5.0) <= 0.9) {
          grid.set(xOuter - xDir, y, z, RUNE_CYAN_CORE, 'emissive_rune');
        } else if (dz === 0 && dy >= 2.5) {
          grid.set(xOuter - xDir, y, z, RUNE_CYAN_EDGE, 'emissive_rune');
        }
      }
    }
  }

  carveRunePanelSide(bx1, 1);
  carveRunePanelSide(bx0, -1);

  // Side sculpted wrought-iron / brass drop ring handles
  for (const sx of [-1, 1]) {
    const xFace = sx > 0 ? bx1 + 1 : bx0 - 1;
    const xOut = sx > 0 ? bx1 + 2 : bx0 - 2;
    // Escutcheon boss at y = 26..29
    for (let y = 26; y <= 29; y++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        grid.set(xFace, y, z, BRASS_MID, 'brass');
      }
    }
    grid.set(xOut, 27, cz, BRASS_HI, 'brass');
    grid.set(xOut, 28, cz, BRASS_HI, 'brass');
    // Ring handle hanging down
    const ringPts = [
      [27, -3], [27, 3],
      [26, -4], [26, 4],
      [25, -4], [25, 4],
      [24, -4], [24, 4],
      [23, -3], [23, 3],
      [22, -2], [22, -1], [22, 0], [22, 1], [22, 2],
    ];
    for (const [ry, dz] of ringPts) {
      grid.set(xOut, ry, cz + dz, IRON_MID, 'iron');
    }
    // Bridge ring top into boss so connected
    grid.set(xOut, 27, cz - 2, IRON_MID, 'iron');
    grid.set(xOut, 27, cz - 1, IRON_MID, 'iron');
    grid.set(xOut, 27, cz + 1, IRON_MID, 'iron');
    grid.set(xOut, 27, cz + 2, IRON_MID, 'iron');
  }

  // 3. Arched / gabled vaulted stone lid (y = 40..66)
  // Overhanging cornice molding lip (y = 40..43)
  setBoxChamferXZ(bx0 - 4, bx1 + 4, 40, 40, bz0 - 4, bz1 + 4, 3, BASALT_DARK, 'stone');
  setBoxChamferXZ(bx0 - 5, bx1 + 5, 41, 42, bz0 - 5, bz1 + 5, 3, paintTrim, 'ashlar');
  setBoxChamferXZ(bx0 - 4, bx1 + 4, 43, 43, bz0 - 4, bz1 + 4, 3, ASHLAR_CAP, 'ashlar');

  // Dentil trim teeth around under-cornice
  for (let x = bx0 - 3; x <= bx1 + 3; x += 4) {
    grid.set(x, 39, bz1 + 2, ASHLAR_TRIM, 'ashlar');
    grid.set(x, 39, bz0 - 2, ASHLAR_TRIM, 'ashlar');
  }
  for (let z = bz0 - 3; z <= bz1 + 3; z += 4) {
    grid.set(bx1 + 2, 39, z, ASHLAR_TRIM, 'ashlar');
    grid.set(bx0 - 2, 39, z, ASHLAR_TRIM, 'ashlar');
  }

  // Vaulted stone arch profile rising along Z, extruded along X
  const vaultY0 = 44;
  const vaultH = 21; // peak at y = 65
  const vaultHalfD = 22;

  for (let x = bx0 - 1; x <= bx1 + 1; x++) {
    for (let z = cz - vaultHalfD; z <= cz + vaultHalfD; z++) {
      const nz = Math.abs(z - cz) / vaultHalfD;
      // Pointed gothic/barrel vault profile
      const archCurve = Math.pow(clamp(1 - nz * nz, 0, 1), 0.72) * 0.65 + (1 - nz) * 0.35;
      const topY = vaultY0 + Math.round(vaultH * archCurve);

      for (let y = vaultY0; y <= topY; y++) {
        const isSurface = (y === topY || x === bx0 - 1 || x === bx1 + 1);
        if (!isSurface) {
          if (y <= vaultY0 + 1) grid.set(x, y, z, BASALT_DARK, 'stone');
          continue;
        }
        const isRibX = (x <= bx0 + 3 || x >= bx1 - 3 || Math.abs(x - cx) <= 2 || Math.abs(x - (cx - 17)) <= 1 || Math.abs(x - (cx + 17)) <= 1);
        if (isRibX) {
          grid.set(x, y, z, paintBasalt(x, y, z), 'stone');
        } else {
          grid.set(x, y, z, paintAshlarXZ(x, y, z), 'ashlar');
        }
      }

      // Recessed glowing cyan rune channel running across mid-slope of vault
      if (Math.abs(nz - 0.50) < 0.085 && x > bx0 + 5 && x < bx1 - 5 && Math.abs(x - cx) > 3 && Math.abs(x - (cx - 17)) > 2 && Math.abs(x - (cx + 17)) > 2) {
        const col = (x % 6 === 0) ? RUNE_AMBER_CORE : RUNE_CYAN_CORE;
        grid.set(x, topY, z, col, 'emissive_rune');
      }

      // Raised rib stone caps flanking the vault
      if (x === bx0 - 1 || x === bx1 + 1 || Math.abs(x - cx) <= 1) {
        grid.set(x, topY + 1, z, x === cx ? BRASS_MID : ASHLAR_CAP, x === cx ? 'brass' : 'ashlar');
      }
    }
  }

  // Gable end amber rune medallions (+X and -X)
  for (const sx of [-1, 1]) {
    const gx = sx > 0 ? bx1 + 2 : bx0 - 2;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.abs(dy) + Math.abs(dz);
        if (d <= 2) {
          grid.set(gx, 52 + dy, cz + dz, RUNE_AMBER_CORE, 'emissive_rune');
        } else if (d === 3) {
          grid.set(gx, 52 + dy, cz + dz, RUNE_CYAN_CORE, 'emissive_rune');
        } else if (d === 4 || d === 5) {
          grid.set(gx, 52 + dy, cz + dz, BRASS_MID, 'brass');
        }
      }
    }
  }

  // Central sculpted brass ridge crest beam along top of vault
  for (let x = bx0 - 2; x <= bx1 + 2; x++) {
    grid.set(x, 65, cz, BRASS_DARK, 'brass');
    grid.set(x, 66, cz - 1, BRASS_MID, 'brass');
    grid.set(x, 66, cz, BRASS_HI, 'brass');
    grid.set(x, 66, cz + 1, BRASS_MID, 'brass');
    if (x % 6 === 0 && x > bx0 + 2 && x < bx1 - 2) {
      grid.set(x, 67, cz, BRASS_MID, 'brass');
      grid.set(x, 68, cz, BRASS_HI, 'brass');
    }
  }

  // 4. Riveted brass clasps with keyhole (front + back)
  // Front central ornate escutcheon plate
  for (let y = 24; y <= 46; y++) {
    const hw = y >= 43 ? 3 : y <= 26 ? 4 : 5;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const zBase = y >= 40 ? bz1 + 5 : bz1 + 1;
      const isEdge = (x === cx - hw || x === cx + hw || y === 24 || y === 46);
      grid.set(x, y, zBase, isEdge ? BRASS_DARK : paintBrass(x, y, zBase), 'brass');
      if (y >= 26 && y <= 44 && Math.abs(x - cx) <= hw - 1) {
        grid.set(x, y, zBase + 1, paintBrass(x, y, zBase + 1), 'brass');
      }
    }
  }
  // Connect escutcheon smoothly over cornice overhang
  for (let z = bz1 + 1; z <= bz1 + 5; z++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      grid.set(x, 40, z, BRASS_MID, 'brass');
      grid.set(x, 41, z, BRASS_HI, 'brass');
    }
  }
  // Crisp dark keyhole cutout
  for (const [kx, ky] of [
    [cx, 33], [cx - 1, 33], [cx + 1, 33],
    [cx, 32], [cx - 1, 32], [cx + 1, 32],
    [cx, 31],
    [cx, 30],
    [cx, 29],
  ]) {
    grid.set(kx, ky, bz1 + 2, IRON_DARK, 'iron');
  }
  // Raised bright brass rivets on central lockplate
  for (const [rx, ry] of [
    [cx - 3, 27], [cx + 3, 27],
    [cx - 3, 37], [cx + 3, 37],
    [cx - 2, 43], [cx + 2, 43],
  ]) {
    grid.set(rx, ry, bz1 + (ry >= 40 ? 6 : 2), BRASS_HI, 'brass');
  }

  // Two flanking riveted brass hasp straps on front
  for (const sx of [-1, 1]) {
    const hx = cx + sx * 17;
    for (let y = 33; y <= 45; y++) {
      const zOff = y >= 40 ? bz1 + 5 : bz1 + 1;
      grid.set(hx - 1, y, zOff, BRASS_DARK, 'brass');
      grid.set(hx, y, zOff, BRASS_MID, 'brass');
      grid.set(hx + 1, y, zOff, BRASS_DARK, 'brass');
      if (y === 34 || y === 38 || y === 43) {
        grid.set(hx, y, zOff + 1, BRASS_HI, 'brass');
      }
    }
    // Bridge over cornice
    for (let z = bz1 + 1; z <= bz1 + 5; z++) {
      grid.set(hx - 1, 41, z, BRASS_MID, 'brass');
      grid.set(hx, 41, z, BRASS_HI, 'brass');
      grid.set(hx + 1, 41, z, BRASS_MID, 'brass');
    }
  }

  // Rear heavy wrought-iron / brass strap hinges
  for (const hx of [cx - 17, cx, cx + 17]) {
    for (let y = 33; y <= 45; y++) {
      const zOff = y >= 40 ? bz0 - 5 : bz0 - 1;
      grid.set(hx - 1, y, zOff, IRON_MID, 'iron');
      grid.set(hx, y, zOff, y === 39 || y === 40 ? BRASS_HI : IRON_MID, y === 39 || y === 40 ? 'brass' : 'iron');
      grid.set(hx + 1, y, zOff, IRON_MID, 'iron');
    }
    for (let z = bz0 - 5; z <= bz0 - 1; z++) {
      grid.set(hx - 1, 41, z, IRON_MID, 'iron');
      grid.set(hx, 41, z, BRASS_MID, 'brass');
      grid.set(hx + 1, 41, z, IRON_MID, 'iron');
    }
  }

  // 5. Sculpted brass corner finials + tall gable-peak finials
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      setFinial(cx + sx * 32, 44, cz + sz * 21, 12);
    }
    // Tall gable-peak finials at both ends
    setFinial(sx > 0 ? bx1 : bx0, 65, cz, 11);
  }

  grid.pruneFloatingVoxels();
  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Runic Deepwell Reliquary',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec,
};

export const entries = [entry];
export default build;
