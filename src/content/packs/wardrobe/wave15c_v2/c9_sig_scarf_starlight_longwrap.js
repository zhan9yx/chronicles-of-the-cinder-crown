/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_scarf_starlight_longwrap.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT13, L3): Starlight Longwrap Astral Scarf.
 * Midnight-indigo astral shawl-tunic wrapped in an asymmetric diagonal starlight longwrap
 * scarf pinned by a crescent silver clasp, cascading down the right flank with star motifs.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ENTRY_KEY = 'c9_sig_scarf_starlight_longwrap';
const SCALE_M = 0.01;
const OFFSET_L3 = 0.036;
const MATERIAL_LIST = Object.freeze(['fabric', 'metal', 'leather', 'crystal']);
const PRESERVE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const STARLIGHT_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'starlight_longwrap_trailing_tail',
    socketId: 'neck',
    anchorBones: Object.freeze(['chest', 'spine', 'shoulder.R']),
    anchorOffset: Object.freeze([0.12, 0.03, -0.15]),
    widthM: 0.22,
    heightM: 0.74,
    pinnedEdge: 'top',
    gridSize: Object.freeze([7, 11]),
    thicknessM: 0.012,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['chest', 'spine', 'pelvis']),
    stiffness: 0.46,
    damping: 0.20,
    windDrag: 0.62,
    materialId: 'fabric',
  }),
  Object.freeze({
    id: 'starlight_front_diagonal_stole',
    socketId: 'neck',
    anchorBones: Object.freeze(['chest', 'spine']),
    anchorOffset: Object.freeze([-0.10, 0.02, 0.16]),
    widthM: 0.19,
    heightM: 0.56,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 9]),
    thicknessM: 0.012,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['chest', 'spine', 'pelvis']),
    stiffness: 0.48,
    damping: 0.22,
    windDrag: 0.58,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_KEY,
  entryId: ENTRY_KEY,
  label: 'Starlight Longwrap Astral Scarf',
  labelZh: '星光长绕披巾上装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_L3,
  clearanceM: OFFSET_L3,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: SCALE_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: PRESERVE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: STARLIGHT_CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveStarlightColors(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const indigo = normalizeHexNumber(src.primary, 0x1e254d);
  const nebula = normalizeHexNumber(src.secondary, 0x3b4886);
  const starCyan = normalizeHexNumber(src.accent, 0x9ce8ff);
  const moonSilver = normalizeHexNumber(src.metal, 0xd4dfee);
  const duskSuede = normalizeHexNumber(src.leather, 0x2d243b);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(nebula),
    accent: hexNumberToString(starCyan),
    metal: hexNumberToString(moonSilver),
    leather: hexNumberToString(duskSuede),
    raw: {
      indigo,
      indigoDeep: scaleLinearHex(indigo, 0.62),
      nebula,
      starCyan,
      moonSilver,
      duskSuede,
    },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lodLevel = cfg.lod === 1 ? 1 : 0;
  const pal = resolveStarlightColors(cfg);

  const dimX = 82;
  const dimY = 72;
  const dimZ = 56;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: SCALE_M,
    materialKeys: MATERIAL_LIST,
  });

  const pIndigo = makeScaledPaint('silk', pal.raw.indigo, SCALE_M, { blendBase: 0.42 });
  const pDeep = makeScaledPaint('silk', pal.raw.indigoDeep, SCALE_M, { blendBase: 0.48 });
  const pNebula = makeScaledPaint('silk', pal.raw.nebula, SCALE_M, { blendBase: 0.36 });
  const pStar = makeScaledPaint('glaze', pal.raw.starCyan, SCALE_M, { blendBase: 0.25 });
  const pSilver = makeScaledPaint('metal', pal.raw.moonSilver, SCALE_M, { blendBase: 0.32 });
  const pSuede = makeScaledPaint('timber', pal.raw.duskSuede, SCALE_M, { blendBase: 0.45 });

  const midX = 41;
  const midZ = 28;
  const plot = (x, y, z, color, matId) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    if (rx >= 2 && rx < dimX - 2 && ry >= 2 && ry < dimY - 2 && rz >= 2 && rz < dimZ - 2) {
      grid.set(rx, ry, rz, color, matId);
    }
  };

  // 1. Sleek fitted midnight-indigo astral tunic bodice (y=8..54, open interior raycast at midX,midZ)
  for (let y = 8; y <= 54; y += 1) {
    const t = (y - 8) / 46;
    const rxOut = 19.6 + Math.sin(t * Math.PI * 0.85) * 1.4 + (y > 46 ? 0.6 : 0);
    const rzOut = 15.2 + Math.sin(t * Math.PI * 0.90) * 1.1;
    const wall = y <= 11 || y >= 51 ? 2.4 : 1.9;
    const rxIn = rxOut - wall;
    const rzIn = rzOut - wall;

    const xMin = Math.floor(midX - rxOut - 1);
    const xMax = Math.ceil(midX + rxOut + 1);
    const zMin = Math.floor(midZ - rzOut - 1);
    const zMax = Math.ceil(midZ + rzOut + 1);

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const dx = x - midX;
        const dz = z - midZ;
        const dOut = (dx * dx) / (rxOut * rxOut) + (dz * dz) / (rzOut * rzOut);
        const dIn = (dx * dx) / (rxIn * rxIn) + (dz * dz) / (rzIn * rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          // Slight V-neckline dip at front top
          if (y >= 50 && dz > 8 && Math.abs(dx) < (y - 49) * 1.8) continue;
          const isHemTrim = y <= 10;
          const isWaistSash = y >= 22 && y <= 25;
          const isStarDot = ((x * 7 + y * 13 + z * 5) % 29 === 0) && y > 13 && y < 48;
          let col = pIndigo(x, y, z);
          let mat = 1;
          if (isHemTrim) {
            col = pSilver(x, y, z);
            mat = 2;
          } else if (isWaistSash) {
            col = pSuede(x, y, z);
            mat = 3;
          } else if (isStarDot) {
            col = pStar(x, y, z);
            mat = 4;
          } else if ((x + y) % 5 === 0) {
            col = pDeep(x, y, z);
          }
          plot(x, y, z, col, mat);
        }
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with short astral sleeves
  for (const side of [-1, 1]) {
    for (let y = 42; y <= 54; y += 1) {
      for (let z = midZ - 6; z <= midZ + 6; z += 1) {
        const dy = (y - 48.0) / 4.0;
        const dz = (z - midZ) / 4.0;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 13; xOff <= 23; xOff += 1) {
          const gx = midX + side * xOff;
          if (grid.inBounds(gx, y, z)) grid.clear(gx, y, z);
        }
      }
    }
  }

  // 2. Sculpted flared short astral sleeves (continuous with shoulders y=36..54)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 14; s += 1) {
      const frac = s / 14;
      const sx = midX + side * (19.0 + s * 0.92);
      const sy = 48.0 - s * 0.58;
      const rRad = 5.8 + frac * 1.4;
      const rIn = rRad - 1.8;
      const dTheta = 0.40 / Math.max(4, rRad);
      for (let th = 0; th < Math.PI * 2; th += dTheta) {
        for (let r = rIn; r <= rRad; r += 0.65) {
          const px = sx + side * Math.cos(th) * 0.4;
          const py = sy + Math.sin(th) * r;
          const pz = midZ + Math.cos(th) * r;
          const isCuff = s >= 12;
          plot(
            px,
            py,
            pz,
            isCuff ? pSilver(px, py, pz) : (s % 4 === 0 ? pNebula(px, py, pz) : pIndigo(px, py, pz)),
            isCuff ? 2 : 1,
          );
        }
      }
    }
  }

  // 3. Layered cowl-collar wrap around upper neck/shoulders (y=50..60, open center)
  for (let y = 50; y <= 60; y += 1) {
    const t = (y - 50) / 10;
    const rxOut = 21.8 - t * 3.8;
    const rzOut = 17.6 - t * 2.8;
    const rxIn = rxOut - 3.0;
    const rzIn = rzOut - 2.8;
    const dTheta = 0.38 / rxOut;
    for (let th = 0; th < Math.PI * 2; th += dTheta) {
      const foldWave = Math.sin(th * 3 + y * 0.45) * 0.7;
      for (let w = 0; w <= 2.6; w += 0.65) {
        const rx = rxIn + w + foldWave;
        const rz = rzIn + w + foldWave;
        const px = midX + Math.cos(th) * rx;
        const pz = midZ + Math.sin(th) * rz;
        const isEdge = y === 60 || y === 50;
        const isStar = Math.abs(Math.sin(th * 6 + y * 0.9)) > 0.96 && y >= 52 && y <= 58;
        plot(
          px,
          y,
          pz,
          isStar ? pStar(px, y, pz) : (isEdge ? pSilver(px, y, pz) : pNebula(px, y, pz)),
          isStar ? 4 : (isEdge ? 2 : 1),
        );
      }
    }
  }

  // 4. Sweeping diagonal starlight scarf drape across front chest (left shoulder to right hip)
  for (let step = 0; step <= 48; step += 1) {
    const u = step / 48;
    const yCenter = 54 - u * 44;
    const angle = 0.25 + u * 2.05; // wraps from left-front across chest toward right-flank
    const baseRx = 22.0 + Math.sin(u * Math.PI) * 1.4;
    const baseRz = 17.8 + Math.sin(u * Math.PI) * 1.2;
    const bandHalfH = 3.2 - u * 0.8;
    for (let dy = -bandHalfH; dy <= bandHalfH; dy += 0.65) {
      const yy = yCenter + dy;
      if (yy < 4) continue;
      for (let dAng = -0.18; dAng <= 0.18; dAng += 0.03) {
        const ang = angle + dAng;
        for (let dr = 0; dr <= 1.8; dr += 0.65) {
          const px = midX - Math.cos(ang) * (baseRx + dr);
          const pz = midZ + Math.sin(ang) * (baseRz + dr);
          const onBorder = Math.abs(dy) >= bandHalfH - 0.7;
          const isConstellation = step % 7 === 0 && Math.abs(dy) < 0.8;
          plot(
            px,
            yy,
            pz,
            isConstellation ? pStar(px, yy, pz) : (onBorder ? pSilver(px, yy, pz) : pNebula(px, yy, pz)),
            isConstellation ? 4 : (onBorder ? 2 : 1),
          );
        }
      }
    }
  }

  // 5. Flowing rear starlight longwrap tail cascading down right-back flank (y=56 down to y=4)
  for (let y = 4; y <= 56; y += 1) {
    const t = (56 - y) / 52;
    const swayX = 11.0 + Math.sin(t * Math.PI * 1.35) * 6.5;
    const zBack = midZ - 17.8 - t * 5.2 + Math.cos(t * Math.PI) * 1.2;
    const halfW = 5.5 + t * 4.2;
    for (let dx = -halfW; dx <= halfW; dx += 0.65) {
      const px = midX + swayX + dx;
      const archZ = zBack - Math.cos((dx / halfW) * Math.PI * 0.5) * 1.6;
      for (let dz = 0; dz <= 1.8; dz += 0.65) {
        const pz = archZ - dz;
        const isBorder = Math.abs(dx) >= halfW - 1.1 || y <= 6;
        const isStar = ((Math.round(px) * 11 + y * 5) % 23 === 0) && !isBorder;
        plot(
          px,
          y,
          pz,
          isStar ? pStar(px, y, pz) : (isBorder ? pSilver(px, y, pz) : pNebula(px, y, pz)),
          isStar ? 4 : (isBorder ? 2 : 1),
        );
      }
    }
  }

  // 6. Crescent moon silver clasp pinned at left collarbone (attached directly to cowl/scarf)
  const claspX = midX - 13;
  const claspY = 51;
  const claspZ = midZ + 16;
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const rOuter = Math.hypot(dx, dy);
      const rCut = Math.hypot(dx - 1.4, dy - 0.5);
      if (rOuter <= 3.1 && rCut >= 1.9) {
        for (let dz = -2; dz <= 1; dz += 1) {
          plot(claspX + dx, claspY + dy, claspZ + dz, pSilver(claspX + dx, claspY + dy, claspZ + dz), 2);
        }
      }
    }
  }
  plot(claspX + 1, claspY, claspZ + 1, pStar(claspX + 1, claspY, claspZ + 1), 4);

  const built = buildCraftAssetHandle(ENTRY_KEY, grid, {
    lodLevel,
    id: ENTRY_KEY,
    entryId: ENTRY_KEY,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_L3,
    clearanceM: OFFSET_L3,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: STARLIGHT_CLOTH_PARTS,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });

  return {
    ...built,
    schemaVersion: 2,
    id: ENTRY_KEY,
    entryId: ENTRY_KEY,
    hostSlot: 'upper_outfit',
    slot: 'upper_outfit',
    mountSlots: ASSET_ENTRY.mountSlots,
    layer: 3,
    layerToken: 'L3',
    shellOffsetMeters: OFFSET_L3,
    clearanceM: OFFSET_L3,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    hasDynamicCloth: true,
    grid,
    clothParts: STARLIGHT_CLOTH_PARTS,
    materialKeys: MATERIAL_LIST,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
      leather: pal.leather,
    },
    garmentMeta: ASSET_ENTRY,
    meta: {
      schemaVersion: 2,
      id: ENTRY_KEY,
      hostSlot: 'upper_outfit',
      layer: 3,
      shellOffsetMeters: OFFSET_L3,
      voxelSizeMeters: SCALE_M,
      optTier: 'G-OPT13',
      hasSplitSkirt: false,
      hasDynamicCloth: true,
      clothPartsCount: STARLIGHT_CLOTH_PARTS.length,
    },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default Object.freeze({
  ASSET_ENTRY,
  GARMENT_DESCRIPTOR,
  build,
  buildVisual,
});
